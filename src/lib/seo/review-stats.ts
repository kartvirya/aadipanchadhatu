import { prisma } from "@/lib/db/client";

/** Approved star ratings only — matches public `/api/v1/products/[id]/reviews/stats`. */
export async function getApprovedProductReviewStats(productId: string) {
  try {
    const approved = await prisma.productFeedback.findMany({
      where: {
        productId,
        status: "approved",
        rating: { not: null },
      },
      select: { rating: true },
    });

    const totalCount = approved.length;
    if (totalCount === 0) return null;

    const averageRating =
      Math.round(
        (approved.reduce((sum, r) => sum + (r.rating || 0), 0) / totalCount) * 10,
      ) / 10;

    return { averageRating, totalCount };
  } catch (err) {
    // P1001 etc. when DB is down, sleeping (e.g. Railway), or unreachable — avoid crashing RSC.
    console.warn("[getApprovedProductReviewStats] skipped:", err);
    return null;
  }
}
