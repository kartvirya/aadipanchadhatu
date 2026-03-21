import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

/**
 * POST /api/v1/products/[id]/feedback/[feedbackId]/helpful
 * Mark a review as helpful (increments helpfulCount)
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; feedbackId: string }> }
) {
  try {
    const { id: productId, feedbackId } = await params;

    const feedback = await prisma.productFeedback.findFirst({
      where: { id: feedbackId, productId, status: "approved" },
    });

    if (!feedback) {
      return errorResponse("Feedback not found", 404);
    }

    const updated = await prisma.productFeedback.update({
      where: { id: feedbackId },
      data: {
        helpfulCount: { increment: 1 },
      },
      select: {
        id: true,
        helpfulCount: true,
      },
    });

    return successResponse(
      { helpfulCount: updated.helpfulCount },
      "Marked as helpful"
    );
  } catch (error: any) {
    console.error("Mark helpful error:", error);
    return errorResponse(error.message || "Failed to mark as helpful", 500);
  }
}
