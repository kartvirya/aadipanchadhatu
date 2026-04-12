import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";
import { updateProductOfferSchema } from "@/lib/validations/product-offer.schema";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const existing = await prisma.productOffer.findUnique({
      where: { id },
      include: { product: { include: { variants: true } } },
    });
    if (!existing) {
      return notFoundResponse("Offer not found");
    }

    const body = await request.json();
    const data = updateProductOfferSchema.parse(body);

    const discountType = data.discountType ?? existing.discountType;
    const percentOff =
      data.percentOff !== undefined
        ? data.percentOff
        : existing.percentOff != null
          ? Number(existing.percentOff)
          : null;
    const salePrice =
      data.salePrice !== undefined
        ? data.salePrice
        : existing.salePrice != null
          ? Number(existing.salePrice)
          : null;

    const product = existing.product;
    const list = Number(product.price);

    if (discountType === "fixed_price" && product.variants.length > 0) {
      return errorResponse(
        "Fixed-price offers only apply to products without variants. Use a percentage discount for products with variants.",
        400
      );
    }

    if (discountType === "percentage" && (percentOff == null || percentOff <= 0)) {
      return errorResponse("percentOff is required for percentage offers", 400);
    }
    if (discountType === "fixed_price" && (salePrice == null || salePrice <= 0)) {
      return errorResponse("salePrice is required for fixed price offers", 400);
    }
    if (discountType === "fixed_price" && salePrice != null && salePrice >= list) {
      return errorResponse("Sale price must be less than the product list price", 400);
    }

    const updated = await prisma.productOffer.update({
      where: { id },
      data: {
        discountType,
        percentOff: discountType === "percentage" ? percentOff : null,
        salePrice: discountType === "fixed_price" ? salePrice : null,
        ...(data.startsAt !== undefined && {
          startsAt: data.startsAt === null ? null : new Date(data.startsAt),
        }),
        ...(data.endsAt !== undefined && {
          endsAt: data.endsAt === null ? null : new Date(data.endsAt),
        }),
        ...(data.title !== undefined && { title: data.title }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      },
      include: {
        product: {
          select: { id: true, title: true, sku: true, status: true, slug: true },
        },
      },
    });

    return successResponse(updated, "Offer updated");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update offer", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.productOffer.delete({
      where: { id },
    });
    return successResponse({ id }, "Offer removed");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.code === "P2025") {
      return notFoundResponse("Offer not found");
    }
    return errorResponse(error.message || "Failed to delete offer", 500);
  }
}
