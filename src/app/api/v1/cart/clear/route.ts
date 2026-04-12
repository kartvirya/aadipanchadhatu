import { NextRequest } from "next/server";
import { clearCart } from "@/lib/services/cart.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { cartSessionCookieOptions } from "@/lib/cart/session-cookie";

function getSessionId(request: NextRequest): string {
  const sessionCookie = request.cookies.get("cart-session-id");
  if (sessionCookie) {
    return sessionCookie.value;
  }
  return `cart-${Date.now()}-${Math.random().toString(36).substring(7)}`;
}

export async function DELETE(request: NextRequest) {
  try {
    const sessionId = getSessionId(request);
    clearCart(sessionId);

    const response = successResponse({ message: "Cart cleared successfully" });
    
    // Set cookie for session tracking
    response.cookies.set(
      "cart-session-id",
      sessionId,
      cartSessionCookieOptions(request, 60 * 60 * 24 * 30)
    );

    return response;
  } catch (error: any) {
    return errorResponse(error.message || "Failed to clear cart", 500);
  }
}