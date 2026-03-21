import { NextRequest } from "next/server";
import { updateCartItem, getCartWithProducts, removeFromCart } from "@/lib/services/cart.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const bulkUpdateSchema = z.object({
  updates: z.array(
    z.object({
      productId: z.string().uuid(),
      variantId: z.string().uuid().optional().nullable(),
      quantity: z.number().int().min(0), // 0 means remove item
    })
  ),
});

function getSessionId(request: NextRequest): string {
  const sessionCookie = request.cookies.get("cart-session-id");
  if (!sessionCookie) {
    return "";
  }
  return sessionCookie.value;
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { updates } = bulkUpdateSchema.parse(body);
    const sessionId = getSessionId(request);

    if (!sessionId) {
      return errorResponse("Cart not found", 404);
    }

    // Process all updates
    for (const update of updates) {
      if (update.quantity === 0) {
        removeFromCart(sessionId, update.productId, update.variantId ?? null);
      } else {
        updateCartItem(
          sessionId,
          update.productId,
          update.quantity,
          update.variantId ?? null
        );
      }
    }

    const cart = await getCartWithProducts(sessionId);

    return successResponse({
      cart,
      updatedItems: updates.length,
    }, "Cart updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update cart", 500);
  }
}