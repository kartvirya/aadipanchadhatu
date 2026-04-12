import { NextRequest } from "next/server";
import { removeFromCart, getCartWithProducts } from "@/lib/services/cart.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

function getSessionId(request: NextRequest): string {
  const sessionCookie = request.cookies.get("cart-session-id");
  if (!sessionCookie) {
    return "";
  }
  return sessionCookie.value;
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const resolvedParams = await params;
    const productId = decodeURIComponent(resolvedParams.productId);
    const sessionId = getSessionId(request);
    const variantId = request.nextUrl.searchParams.get("variantId");

    if (!sessionId) {
      return errorResponse("Cart not found", 404);
    }

    removeFromCart(sessionId, productId, variantId || null);
    const cart = await getCartWithProducts(sessionId);

    return successResponse(cart, "Item removed from cart");
  } catch (error: any) {
    return errorResponse(error.message || "Failed to remove item from cart", 500);
  }
}
