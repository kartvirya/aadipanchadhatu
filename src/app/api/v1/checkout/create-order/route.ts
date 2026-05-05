import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getCartWithProducts, clearCart } from "@/lib/services/cart.service";
import {
  reserveStockForCheckout,
  consumeReservationsForOrder,
  releaseReservationsForSession,
  tryFulfillPaidOrderInventory,
  applyVariantDeductionsAfterReservationConsume,
  resolveVariantIdForOrderItem,
} from "@/lib/services/inventory.service";
import { hasAdvancedInventoryColumns } from "@/lib/inventory/schemaSupport";
import { DEFAULT_SHIPPING_FEE_RS, shippingFeeForCartLines } from "@/lib/shipping/order-shipping";
import { getWarehouseLocationFromDb } from "@/lib/cms/warehouse-location";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { orderAddressSchema } from "@/lib/validations/order.schema";

const createOrderSchema = z.object({
  shippingAddress: orderAddressSchema,
  billingAddress: orderAddressSchema,
  paymentMethod: z.enum(["esewa", "cod"]),
  couponCode: z.string().optional(),
  notes: z.string().optional(),
});

function getSessionId(request: NextRequest): string {
  const sessionCookie = request.cookies.get("cart-session-id");
  if (sessionCookie) {
    return sessionCookie.value;
  }
  throw new Error("No cart session found");
}

function generateOrderNumber(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${date}-${random}`;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    const validatedData = createOrderSchema.parse(body);
    
    const sessionId = getSessionId(request);
    const cartItems = await getCartWithProducts(sessionId);
    
    if (!cartItems || cartItems.length === 0) {
      return errorResponse("Cart is empty", 400);
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = cartItems.map((item) => {
      if (!item) throw new Error("Invalid cart item");
      const itemTotal = item.unitPrice * item.quantity;
      subtotal += itemTotal;

      const titleParts = String(item.title || "").split(" — ");
      const inferredVariantName = titleParts.length > 1 ? titleParts.slice(1).join(" — ").trim() : "";

      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: itemTotal,
        productSnapshot: {
          title: item.title,
          price: item.unitPrice,
          imageUrl: item.imageUrl,
          ...(item.variantId ? { variantId: item.variantId } : {}),
          ...(inferredVariantName ? { variantName: inferredVariantName } : {}),
        },
      };
    });

    const productIdsForShip = Array.from(
      new Set(
        cartItems
          .filter((item): item is NonNullable<typeof item> => Boolean(item))
          .map((item) => item.productId)
      )
    );
    const productsForShip =
      productIdsForShip.length > 0
        ? await prisma.product.findMany({
            where: { id: { in: productIdsForShip } },
            select: { id: true, freeShipping: true },
          })
        : [];
    const shipMap = new Map(productsForShip.map((p) => [p.id, p.freeShipping]));
    const warehouse = await getWarehouseLocationFromDb(prisma);
    const shippingCost = shippingFeeForCartLines(
      cartItems
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
        .map((item) => ({
          productId: item.productId,
          freeShipping: shipMap.get(item.productId) ?? false,
        })),
      DEFAULT_SHIPPING_FEE_RS,
      validatedData.shippingAddress,
      { lat: warehouse.lat, lng: warehouse.lng }
    );
    
    // Apply coupon if provided
    let discountAmount = 0;
    if (validatedData.couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: validatedData.couponCode.toUpperCase() },
      });
      
      if (coupon && coupon.isActive) {
        const now = new Date();
        if (now >= coupon.validFrom && now <= coupon.validUntil) {
          if (!coupon.minimumAmount || subtotal >= Number(coupon.minimumAmount)) {
            if (coupon.discountType === "percentage") {
              discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
              if (coupon.maximumDiscount) {
                discountAmount = Math.min(discountAmount, Number(coupon.maximumDiscount));
              }
            } else {
              discountAmount = Number(coupon.discountValue);
            }
          }
        }
      }
    }

    const totalAmount = subtotal + shippingCost - discountAmount;
    const orderNumber = generateOrderNumber();

    // Reserve first, then consume to avoid overselling under concurrency.
    await reserveStockForCheckout(
      cartItems
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
        .map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      sessionId
    );

    // Create order in database
    let order: any;
    try {
      order = await prisma.order.create({
        data: {
          orderNumber,
          userId: session?.user?.id || null,
          status: "pending",
          paymentStatus: "pending",
          paymentMethod: validatedData.paymentMethod,
          subtotal,
          shippingCost,
          discountAmount,
          totalAmount,
          shippingAddress: validatedData.shippingAddress,
          billingAddress: validatedData.billingAddress,
          notes: validatedData.notes,
          items: {
            create: orderItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice,
              productSnapshot: item.productSnapshot,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: {
                    where: { isPrimary: true },
                    take: 1,
                  },
                },
              },
            },
          },
        },
      });

      await consumeReservationsForOrder(sessionId, order.id);
    } catch (consumeError) {
      await releaseReservationsForSession(sessionId);
      throw consumeError;
    }

    const advanced = await hasAdvancedInventoryColumns();
    if (!advanced) {
      await tryFulfillPaidOrderInventory(order.id);
    } else {
      await applyVariantDeductionsAfterReservationConsume(order.id);
      // Audit rows for non-variant lines (variant sales already log via deductVariantStock).
      for (const line of order.items ?? []) {
        const variantId = await resolveVariantIdForOrderItem(
          line.productSnapshot,
          line.productId
        );
        if (variantId) continue;
        await prisma.inventoryTransaction.create({
          data: {
            productId: line.productId,
            transactionType: "sale",
            quantity: -line.quantity,
            referenceType: "order",
            referenceId: order.id,
            createdById: session?.user?.id || null,
          },
        });
      }
    }

    // Clear cart after successful order creation
    clearCart(sessionId);

    return successResponse({
      order,
      message: "Order created successfully",
    });
  } catch (error: any) {
    console.error("Create order error:", error);
    return errorResponse(error.message || "Failed to create order", 500);
  }
}