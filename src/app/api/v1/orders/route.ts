import { NextRequest } from "next/server";
import { createOrderSchema } from "@/lib/validations/order.schema";
import { createOrder } from "@/lib/services/order.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";
import { DEFAULT_SHIPPING_FEE_RS, shippingFeeForCartLines } from "@/lib/shipping/order-shipping";
import { getWarehouseLocationFromDb } from "@/lib/cms/warehouse-location";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";

/**
 * @route GET /api/v1/orders
 * @desc Get user's orders with pagination and filters
 * @access Private
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status");
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {
      userId: session.user.id,
    };

    if (status) {
      where.status = status;
    }

    // Get total count
    const total = await prisma.order.count({ where });

    // Get orders
    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                slug: true,
                images: {
                  where: { isPrimary: true },
                  take: 1,
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    });

    return successResponse({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("Get orders error:", error);
    return errorResponse(error.message || "Failed to get orders", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return errorResponse("Please sign in to place an order.", 401);
    }
    const user = session.user;
    const body = await request.json();
    const validatedData = createOrderSchema.parse(body);

    // Get cart items from session or request
    // For now, we'll expect items in the request body
    const { items } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return errorResponse("Cart is empty", 400);
    }

    // Validate and calculate totals
    let subtotal = 0;
    const orderItems = [];
    const linesForShipping: { productId: string; freeShipping: boolean }[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { images: true, variants: true },
      });

      if (!product) {
        return errorResponse(`Product ${item.productId} not found`, 404);
      }

      let variantId: string | null = item.variantId ?? null;
      if (product.variants.length > 0 && !variantId) {
        const def = product.variants.find((v) => v.isDefault) || product.variants[0];
        variantId = def.id;
      }

      let price: number;
      let snapshot: Record<string, unknown>;

      if (variantId) {
        const v = product.variants.find((x) => x.id === variantId);
        if (!v) {
          return errorResponse(`Invalid variant for ${product.title}`, 400);
        }
        if (v.stockQuantity < item.quantity) {
          return errorResponse(`Insufficient stock for ${product.title} (${v.name})`, 400);
        }
        price = Number(v.discountedPrice ?? v.price);
        snapshot = {
          id: product.id,
          title: product.title,
          sku: product.sku,
          variantId: v.id,
          variantName: v.name,
          variantSku: v.sku,
          price: product.price,
          discountedPrice: product.discountedPrice,
          images: product.images,
        };
      } else {
        if (product.stockQuantity < item.quantity) {
          return errorResponse(`Insufficient stock for ${product.title}`, 400);
        }
        price = Number(product.discountedPrice ?? product.price);
        snapshot = {
          id: product.id,
          title: product.title,
          sku: product.sku,
          price: product.price,
          discountedPrice: product.discountedPrice,
          images: product.images,
        };
      }

      const itemTotal = price * item.quantity;
      subtotal += itemTotal;

      linesForShipping.push({
        productId: product.id,
        freeShipping: product.freeShipping,
      });

      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: price,
        productSnapshot: snapshot,
      });
    }

    // Calculate discount if coupon provided
    let discountAmount = 0;
    let appliedCouponId: string | null = null;
    if (validatedData.couponCode) {
      const normalizedCouponCode = validatedData.couponCode.trim().toUpperCase();
      const coupon = await prisma.coupon.findUnique({
        where: { code: normalizedCouponCode },
      });

      if (!coupon) {
        return errorResponse("Invalid coupon code", 400);
      }
      if (!coupon.isActive) {
        return errorResponse("Coupon is not active", 400);
      }
      const now = new Date();
      if (now < coupon.validFrom || now > coupon.validUntil) {
        return errorResponse("Coupon has expired", 400);
      }
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return errorResponse("Coupon usage limit reached", 400);
      }
      if (coupon.minimumAmount && subtotal < Number(coupon.minimumAmount)) {
        return errorResponse(
          `Minimum order amount is Rs ${coupon.minimumAmount}`,
          400
        );
      }

      if (coupon.discountType === "percentage") {
        discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
        if (coupon.maximumDiscount) {
          discountAmount = Math.min(discountAmount, Number(coupon.maximumDiscount));
        }
      } else {
        discountAmount = Number(coupon.discountValue);
      }
      discountAmount = Math.min(discountAmount, subtotal);
      appliedCouponId = coupon.id;
    }

    const warehouse = await getWarehouseLocationFromDb(prisma);
    const shippingCost = shippingFeeForCartLines(
      linesForShipping,
      DEFAULT_SHIPPING_FEE_RS,
      validatedData.shippingAddress,
      { lat: warehouse.lat, lng: warehouse.lng }
    );

    const order = await createOrder({
      userId: user.id,
      items: orderItems,
      shippingAddress: validatedData.shippingAddress,
      billingAddress: validatedData.billingAddress,
      paymentMethod: validatedData.paymentMethod,
      subtotal,
      shippingCost,
      discountAmount,
      notes: validatedData.notes,
    });

    if (appliedCouponId) {
      await prisma.coupon.update({
        where: { id: appliedCouponId },
        data: { usedCount: { increment: 1 } },
      });
    }

    if (validatedData.paymentMethod === "cod") {
      const { tryFulfillPaidOrderInventory } = await import(
        "@/lib/services/inventory.service"
      );
      await tryFulfillPaidOrderInventory(order.id);
    }
    // For eSewa, stock will be deducted in payment success callback

    return successResponse(order, "Order created successfully", 201);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to create order", 500);
  }
}
