import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const updateVariantSchema = z.object({
  sku: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  attributes: z.record(z.string(), z.any()).optional(),
  price: z.number().positive().optional(),
  discountedPrice: z.number().positive().optional().nullable(),
  stockQuantity: z.number().int().min(0).optional(),
  isDefault: z.boolean().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> | { id: string; variantId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== "admin" && session.user.role !== "staff")) {
      return errorResponse("Unauthorized", 401);
    }

    const { variantId, id } = await Promise.resolve(params);
    const body = await request.json();
    const validatedData = updateVariantSchema.parse(body);

    // If this is set as default, unset other defaults
    if (validatedData.isDefault) {
      await prisma.productVariant.updateMany({
        where: { productId: id, isDefault: true, id: { not: variantId } },
        data: { isDefault: false },
      });
    }

    const variant = await prisma.productVariant.update({
      where: { id: variantId },
      data: validatedData,
    });

    return successResponse(variant, "Variant updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Error updating variant:", error);
    return errorResponse(error.message || "Failed to update variant", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> | { id: string; variantId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== "admin" && session.user.role !== "staff")) {
      return errorResponse("Unauthorized", 401);
    }

    const { variantId } = await Promise.resolve(params);
    await prisma.productVariant.delete({
      where: { id: variantId },
    });

    return successResponse(null, "Variant deleted successfully");
  } catch (error: any) {
    console.error("Error deleting variant:", error);
    return errorResponse(error.message || "Failed to delete variant", 500);
  }
}
