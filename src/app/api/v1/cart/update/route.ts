import { NextRequest } from "next/server";
import { updateCartItemSchema } from "@/lib/validations/cart.schema";
import { updateCartItem, getCartWithProducts } from "@/lib/services/cart.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const updateCartSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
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
    const validatedData = updateCartSchema.parse(body);
    const sessionId = getSessionId(request);

    if (!sessionId) {
      return errorResponse("Cart not found", 404);
    }

    updateCartItem(sessionId, validatedData.productId, validatedData.quantity);
    const cart = await getCartWithProducts(sessionId);

    return successResponse(cart, "Cart updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update cart", 500);
  }
}
