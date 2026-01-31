import { NextRequest } from "next/server";
import { getCartWithProducts } from "@/lib/services/cart.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getToken } from "next-auth/jwt";
import { cookies } from "next/headers";

function getSessionId(request: NextRequest): string {
  // Try to get from auth token first
  // Otherwise use a cookie-based session ID
  const sessionCookie = request.cookies.get("cart-session-id");
  if (sessionCookie) {
    return sessionCookie.value;
  }

  // Generate new session ID
  const newSessionId = `cart-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  return newSessionId;
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = getSessionId(request);
    const cart = await getCartWithProducts(sessionId);

    return successResponse(cart);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch cart", 500);
  }
}
