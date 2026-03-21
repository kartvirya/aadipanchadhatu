import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getCurrentUser } from "@/lib/auth/utils";
import { z } from "zod";

const updateSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
});

// PATCH /api/v1/admin/products/[id]/questions/[questionId] - Approve/reject question
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !["admin", "staff"].includes(user.role)) {
      return errorResponse("Unauthorized", 401);
    }

    const resolvedParams = await params;
    const body = await request.json();
    const { status } = updateSchema.parse(body);

    const question = await prisma.productQuestion.findFirst({
      where: {
        id: resolvedParams.questionId,
        productId: resolvedParams.id,
      },
    });

    if (!question) {
      return errorResponse("Question not found", 404);
    }

    await prisma.productQuestion.update({
      where: { id: resolvedParams.questionId },
      data: { status },
    });

    return successResponse({ status });
  } catch (error: unknown) {
    console.error("Update question error:", error);
    if (error instanceof z.ZodError) {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse("Failed to update question", 500);
  }
}
