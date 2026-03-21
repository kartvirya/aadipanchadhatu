import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getCurrentUser } from "@/lib/auth/utils";
import { z } from "zod";

const updateFeedbackSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  content: z.string().min(10, "Feedback must be at least 10 characters").max(1000).optional(),
});

/**
 * PUT /api/v1/products/[id]/feedback/[feedbackId]
 * Edit own review (customer only, own feedback)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; feedbackId: string }> }
) {
  try {
    const { id: productId, feedbackId } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const feedback = await prisma.productFeedback.findFirst({
      where: { id: feedbackId, productId },
    });

    if (!feedback) {
      return errorResponse("Feedback not found", 404);
    }

    if (feedback.userId !== user.id) {
      return errorResponse("You can only edit your own review", 403);
    }

    const body = await request.json();
    const validated = updateFeedbackSchema.parse(body);

    const updated = await prisma.productFeedback.update({
      where: { id: feedbackId },
      data: {
        ...(validated.rating != null && { rating: validated.rating }),
        ...(validated.content != null && { content: validated.content }),
      },
      select: {
        id: true,
        rating: true,
        content: true,
        status: true,
        updatedAt: true,
      },
    });

    return successResponse(updated, "Review updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Update feedback error:", error);
    return errorResponse(error.message || "Failed to update review", 500);
  }
}

/**
 * DELETE /api/v1/products/[id]/feedback/[feedbackId]
 * Delete own review (customer only, own feedback)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; feedbackId: string }> }
) {
  try {
    const { id: productId, feedbackId } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const feedback = await prisma.productFeedback.findFirst({
      where: { id: feedbackId, productId },
    });

    if (!feedback) {
      return errorResponse("Feedback not found", 404);
    }

    if (feedback.userId !== user.id) {
      return errorResponse("You can only delete your own review", 403);
    }

    await prisma.productFeedback.delete({
      where: { id: feedbackId },
    });

    return successResponse(null, "Review deleted successfully");
  } catch (error: any) {
    console.error("Delete feedback error:", error);
    return errorResponse(error.message || "Failed to delete review", 500);
  }
}
