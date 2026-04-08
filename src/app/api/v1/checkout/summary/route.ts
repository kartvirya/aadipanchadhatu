import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getCartWithProducts } from "@/lib/services/cart.service";
import { z } from "zod";
import { hasAdvancedInventoryColumns } from "@/lib/inventory/schemaSupport";

const checkoutSummarySchema = z.object({
  couponCode: z.string().optional(),
  shippingMethod: z.enum(["standard", "express"]).default("standard"),
  city: z.string().min(1),
});

function getSessionId(request: NextRequest): string {
  const sessionCookie = request.cookies.get("cart-session-id");
  if (sessionCookie) {
    return sessionCookie.value;
  }
  throw new Error("No cart session found");
}

export async function POST(request: NextRequest) {
  try {
    const advanced = await hasAdvancedInventoryColumns();
    const body = await request.json();
    const { couponCode, shippingMethod, city } = checkoutSummarySchema.parse(body);
    
    const sessionId = getSessionId(request);
    const cartItems = await getCartWithProducts(sessionId);
    
    if (!cartItems || cartItems.length === 0) {
      return errorResponse("Cart is empty", 400);
    }

    // Calculate subtotal
    let subtotal = 0;
    const itemsSummary = cartItems.map((item) => {
      if (!item) return null;
      const itemTotal = item.unitPrice * item.quantity;
      subtotal += itemTotal;
      
      return {
        productId: item.productId,
        title: item.title,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: itemTotal,
        imageUrl: item.imageUrl,
      };
    }).filter(Boolean);

    // Pre-check available stock (on-hand minus active reservations).
    for (const item of cartItems) {
      if (!item) continue;
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        select: {
          title: true,
          stockQuantity: true,
          ...(advanced ? { availableQuantity: true } : {}),
        } as any,
      });
      if (!product) {
        return errorResponse(`Product not found for item ${item.productId}`, 400);
      }
      const available = advanced
        ? ((product as any).availableQuantity ?? product.stockQuantity)
        : product.stockQuantity;
      if (available < item.quantity) {
        return errorResponse(
          `Insufficient available stock for ${product.title}. Only ${available} left.`,
          400
        );
      }
    }

    // Calculate shipping cost
    let shippingCost = 100; // Standard shipping
    if (shippingMethod === "express") {
      shippingCost = 200;
    }

    // Add location-based charges
    const cityLower = city.toLowerCase();
    if (!cityLower.includes("kathmandu") && 
        !cityLower.includes("lalitpur") && 
        !cityLower.includes("bhaktapur")) {
      shippingCost += 50; // Outside valley charge
    }

    // Apply coupon if provided
    let discountAmount = 0;
    let couponDetails = null;
    
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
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
          `Minimum order amount is NPR ${coupon.minimumAmount}`,
          400
        );
      }

      // Calculate discount
      if (coupon.discountType === "percentage") {
        discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
        if (coupon.maximumDiscount) {
          discountAmount = Math.min(discountAmount, Number(coupon.maximumDiscount));
        }
      } else {
        discountAmount = Number(coupon.discountValue);
      }

      couponDetails = {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount,
      };
    }

    const totalAmount = subtotal + shippingCost - discountAmount;

    return successResponse({
      items: itemsSummary,
      summary: {
        subtotal,
        shippingCost,
        discountAmount,
        totalAmount,
        itemCount: itemsSummary.length,
        totalQuantity: cartItems.reduce((sum, item) => sum + (item?.quantity || 0), 0),
      },
      shipping: {
        method: shippingMethod,
        cost: shippingCost,
        city,
      },
      coupon: couponDetails,
    });
  } catch (error: any) {
    console.error("Checkout summary error:", error);
    return errorResponse(error.message || "Failed to calculate checkout summary", 500);
  }
}