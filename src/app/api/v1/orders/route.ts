import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/utils";
import { createOrderSchema } from "@/lib/validations/order.schema";
import { createOrder } from "@/lib/services/order.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";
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
    const user = await requireAuth();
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

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { images: true },
      });

      if (!product) {
        return errorResponse(`Product ${item.productId} not found`, 404);
      }

      if (product.stockQuantity < item.quantity) {
        return errorResponse(
          `Insufficient stock for ${product.title}`,
          400
        );
      }

      const price = product.discountedPrice || product.price;
      const itemTotal = price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: price,
        productSnapshot: {
          id: product.id,
          title: product.title,
          sku: product.sku,
          price: product.price,
          discountedPrice: product.discountedPrice,
          images: product.images,
        },
      });
    }

    // Calculate discount if coupon provided
    let discountAmount = 0;
    if (validatedData.couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: validatedData.couponCode },
      });

      if (coupon && coupon.isActive) {
        const now = new Date();
        if (now >= coupon.validFrom && now <= coupon.validUntil) {
          if (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit) {
            if (coupon.discountType === "percentage") {
              discountAmount = (subtotal * coupon.discountValue) / 100;
              if (coupon.maximumDiscount) {
                discountAmount = Math.min(discountAmount, coupon.maximumDiscount);
              }
            } else {
              discountAmount = coupon.discountValue;
            }
          }
        }
      }
    }

    // Shipping cost will be calculated by logistics service
    const shippingCost = 0; // Will be updated after logistics calculation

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

    // Reserve stock (deduct on payment success for eSewa, immediately for COD)
    const { deductStock } = await import("@/lib/services/inventory.service");
    if (validatedData.paymentMethod === "cod") {
      // For COD, deduct stock immediately
      for (const item of orderItems) {
        try {
          await deductStock(item.productId, item.quantity, "order", order.id);
        } catch (error) {
          console.error(`Failed to deduct stock for product ${item.productId}:`, error);
        }
      }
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
