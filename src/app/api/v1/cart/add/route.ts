import { NextRequest } from "next/server";
import { addToCartSchema } from "@/lib/validations/cart.schema";
import { addToCart, getCartWithProducts } from "@/lib/services/cart.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";

function getSessionId(request: NextRequest): string {
  const sessionCookie = request.cookies.get("cart-session-id");
  if (sessionCookie) {
    return sessionCookie.value;
  }
  const newSessionId = `cart-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  return newSessionId;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = addToCartSchema.parse(body);

    // Verify product exists and get details
    const product = await prisma.product.findUnique({
      where: { id: validatedData.productId },
      include: {
        images: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    });

    if (!product) {
      return errorResponse("Product not found", 404);
    }

    if (product.status !== "published") {
      return errorResponse("Product is not available", 400);
    }

    if (product.stockQuantity < validatedData.quantity) {
      return errorResponse("Insufficient stock", 400);
    }

    const price = product.discountedPrice || product.price;
    const sessionId = getSessionId(request);

    addToCart(sessionId, {
      productId: product.id,
      quantity: validatedData.quantity,
      unitPrice: Number(price),
      title: product.title,
      imageUrl: product.images[0]?.imageUrl,
    });

    const cart = await getCartWithProducts(sessionId);

    const response = successResponse(cart, "Item added to cart");
    response.cookies.set("cart-session-id", sessionId, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to add item to cart", 500);
  }
}
