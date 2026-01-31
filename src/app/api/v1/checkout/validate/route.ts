import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const validateCartSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().positive(),
    })
  ),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = validateCartSchema.parse(body);

    const errors: string[] = [];
    const validatedItems = [];

    for (const item of validatedData.items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        errors.push(`Product ${item.productId} not found`);
        continue;
      }

      if (product.status !== "published") {
        errors.push(`${product.title} is not available`);
        continue;
      }

      if (product.stockQuantity < item.quantity) {
        errors.push(`Insufficient stock for ${product.title}`);
        continue;
      }

      validatedItems.push({
        productId: product.id,
        quantity: item.quantity,
        product,
      });
    }

    if (errors.length > 0) {
      return errorResponse("Validation failed", 400, { errors });
    }

    return successResponse({
      valid: true,
      items: validatedItems,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to validate cart", 500);
  }
}
