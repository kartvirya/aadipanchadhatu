import { NextRequest } from "next/server";
import { clearCart } from "@/lib/services/cart.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { NextResponse } from "next/server";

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
    response.cookies.set("cart-session-id", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch (error: any) {
    return errorResponse(error.message || "Failed to clear cart", 500);
  }
}