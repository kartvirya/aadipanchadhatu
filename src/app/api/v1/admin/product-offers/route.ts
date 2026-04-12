import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { createProductOfferSchema } from "@/lib/validations/product-offer.schema";
import { z } from "zod";

const listQuerySchema = z.object({
  page: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 1)),
  limit: z.string().optional().transform((v) => (v ? parseInt(v, 10) : 50)),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const { page, limit } = listQuerySchema.parse({
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
    });

    const [rows, total] = await Promise.all([
      prisma.productOffer.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        include: {
          product: {
            select: {
              id: true,
              title: true,
              sku: true,
              status: true,
              slug: true,
              price: true,
              discountedPrice: true,
            },
          },
        },
      }),
      prisma.productOffer.count(),
    ]);

    return successResponse({
      data: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to list offers", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const data = createProductOfferSchema.parse(body);

    const product = await prisma.product.findUnique({
      where: { id: data.productId },
      include: { variants: true },
    });
    if (!product) {
      return errorResponse("Product not found", 404);
    }

    if (data.discountType === "fixed_price" && product.variants.length > 0) {
      return errorResponse(
        "Fixed-price offers only apply to products without variants. Use a percentage discount for products with variants.",
        400
      );
    }

    const list = Number(product.price);
    if (data.discountType === "fixed_price" && data.salePrice != null && data.salePrice >= list) {
      return errorResponse("Sale price must be less than the product list price", 400);
    }

    const created = await prisma.productOffer.create({
      data: {
        productId: data.productId,
        discountType: data.discountType,
        percentOff: data.discountType === "percentage" ? data.percentOff : null,
        salePrice: data.discountType === "fixed_price" ? data.salePrice : null,
        startsAt: data.startsAt ? new Date(data.startsAt) : null,
        endsAt: data.endsAt ? new Date(data.endsAt) : null,
        title: data.title ?? null,
        isActive: data.isActive ?? true,
        sortOrder: data.sortOrder ?? 0,
      },
      include: {
        product: {
          select: { id: true, title: true, sku: true, status: true, slug: true },
        },
      },
    });

    return successResponse(created, "Offer created", 201);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    if (error.code === "P2002") {
      return errorResponse("This product already has an offer. Edit or remove it first.", 409);
    }
    return errorResponse(error.message || "Failed to create offer", 500);
  }
}
