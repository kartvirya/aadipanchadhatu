import { NextRequest } from "next/server";
import { addToCartSchema } from "@/lib/validations/cart.schema";
import { addToCart, getCartWithProducts } from "@/lib/services/cart.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";
import { cartSessionCookieOptions } from "@/lib/cart/session-cookie";
import { resolveCartUnitPrice } from "@/lib/product-offers/pricing";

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
    let variantId = validatedData.variantId ?? null;

    const product = await prisma.product.findUnique({
      where: { id: validatedData.productId },
      include: {
        images: {
          orderBy: { displayOrder: "asc" },
        },
        variants: true,
        productOffer: true,
      },
    });

    if (!product) {
      return errorResponse("Product not found", 404);
    }

    if (product.status !== "published") {
      return errorResponse("Product is not available", 400);
    }

    let unitPrice: number;
    let title: string;
    let imageUrl: string | undefined;
    const primary =
      product.images.find((im) => im.isPrimary) || product.images[0];

    if (product.variants.length > 0 && !variantId) {
      const def = product.variants.find((v) => v.isDefault) || product.variants[0];
      variantId = def.id;
    }

    if (variantId) {
      const variant = product.variants.find((v) => v.id === variantId);
      if (!variant) {
        return errorResponse("Variant not found", 404);
      }
      if (variant.stockQuantity < validatedData.quantity) {
        return errorResponse("Insufficient stock for this variant", 400);
      }
      unitPrice = resolveCartUnitPrice(product, variantId);
      title = `${product.title} — ${variant.name}`;
      imageUrl = primary?.imageUrl;
    } else {
      if (product.stockQuantity < validatedData.quantity) {
        return errorResponse("Insufficient stock", 400);
      }
      unitPrice = resolveCartUnitPrice(product, null);
      title = product.title;
      imageUrl = primary?.imageUrl;
    }

    const sessionId = getSessionId(request);

    addToCart(sessionId, {
      productId: product.id,
      variantId,
      quantity: validatedData.quantity,
      unitPrice,
      title,
      imageUrl,
    });

    const cart = await getCartWithProducts(sessionId);

    const response = successResponse(cart, "Item added to cart");
    response.cookies.set(
      "cart-session-id",
      sessionId,
      cartSessionCookieOptions(request, 60 * 60 * 24 * 7)
    );

    return response;
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to add item to cart", 500);
  }
}
