import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

/**
 * GET /api/v1/products/[id]/reviews/stats
 * Get review statistics for a product (avg rating, count, distribution)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return errorResponse("Product not found", 404);
    }

    const approved = await prisma.productFeedback.findMany({
      where: {
        productId,
        status: "approved",
        rating: { not: null },
      },
      select: { rating: true },
    });

    const totalCount = approved.length;
    const avgRating =
      totalCount > 0
        ? Math.round(
            (approved.reduce((sum, r) => sum + (r.rating || 0), 0) / totalCount) * 10
          ) / 10
        : 0;

    const distribution = [1, 2, 3, 4, 5].map((star) => ({
      star,
      count: approved.filter((r) => r.rating === star).length,
    }));

    return successResponse({
      averageRating: avgRating,
      totalCount,
      distribution,
    });
  } catch (error: any) {
    console.error("Get review stats error:", error);
    return errorResponse("Failed to fetch review stats", 500);
  }
}
