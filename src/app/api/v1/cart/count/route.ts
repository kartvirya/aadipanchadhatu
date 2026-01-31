import { NextRequest } from "next/server";
import { getCart } from "@/lib/services/cart.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

function getSessionId(request: NextRequest): string {
  const sessionCookie = request.cookies.get("cart-session-id");
  if (sessionCookie) {
    return sessionCookie.value;
  }
  return `cart-${Date.now()}-${Math.random().toString(36).substring(7)}`;
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = getSessionId(request);
    const cart = getCart(sessionId);
    
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const uniqueItems = cart.length;

    return successResponse({
      totalItems: count,
      uniqueItems,
      items: cart.length
    });
  } catch (error: any) {
    return errorResponse(error.message || "Failed to get cart count", 500);
  }
}