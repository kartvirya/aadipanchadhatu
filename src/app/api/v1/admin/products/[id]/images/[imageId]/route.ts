import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { deleteProductImage } from "@/lib/services/product.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";
import { z } from "zod";

const updateImageSchema = z.object({
  isPrimary: z.boolean().optional(),
  altText: z.string().optional(),
  displayOrder: z.number().int().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> | { id: string; imageId: string } }
) {
  try {
    await requireAdmin();

    const { id, imageId } = await Promise.resolve(params);
    const body = await request.json();
    const validatedData = updateImageSchema.parse(body);

    // Update image
    const image = await prisma.productImage.update({
      where: { id: imageId },
      data: {
        ...(validatedData.isPrimary !== undefined && { isPrimary: validatedData.isPrimary }),
        ...(validatedData.altText !== undefined && { altText: validatedData.altText }),
        ...(validatedData.displayOrder !== undefined && { displayOrder: validatedData.displayOrder }),
      },
    });

    // If setting as primary, unset all other primary images for this product
    if (validatedData.isPrimary === true) {
      await prisma.productImage.updateMany({
        where: {
          productId: id,
          id: { not: imageId },
        },
        data: { isPrimary: false },
      });
    }

    return successResponse(image, "Image updated successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update image", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> | { id: string; imageId: string } }
) {
  try {
    await requireAdmin();

    const { imageId } = await Promise.resolve(params);
    await deleteProductImage(imageId);

    return successResponse(null, "Image deleted successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to delete image", 500);
  }
}
