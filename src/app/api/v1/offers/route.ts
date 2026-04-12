import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { serializeProductForStorefront } from "@/lib/product-offers/pricing";
import { enrichProductsWithReviewStats } from "@/lib/services/product.service";
import { z } from "zod";

const querySchema = z.object({
  limit: z.string().optional().transform((v) => (v ? Math.min(parseInt(v, 10) || 12, 48) : 12)),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const { limit } = querySchema.parse({ limit: searchParams.get("limit") || undefined });
    const now = new Date();

    const offers = await prisma.productOffer.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
        product: {
          status: "published",
          // Match storefront reality: on-hand (`stockQuantity`), sellable (`availableQuantity` when inventory
          // updates it), or variant lines — any of these can carry "in stock" while the others stay 0.
          OR: [
            { stockQuantity: { gt: 0 } },
            { availableQuantity: { gt: 0 } },
            { variants: { some: { stockQuantity: { gt: 0 } } } },
          ],
        },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: limit,
      include: {
        product: {
          include: {
            category: true,
            images: { orderBy: { displayOrder: "asc" } },
            variants: { orderBy: { displayOrder: "asc" } },
          },
        },
      },
    });

    const products = offers
      .map((o) => ({
        ...o.product,
        productOffer: o,
      }))
      .filter((p) => p.status === "published");

    const serialized = products.map((p) => serializeProductForStorefront(p as any));
    const withRatings = await enrichProductsWithReviewStats(serialized);

    return successResponse(withRatings);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to load offers", 500);
  }
}
