import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

// POST /api/v1/products/[id]/questions/[questionId]/answers/[answerId]/helpful
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; questionId: string; answerId: string }> }
) {
  try {
    const resolvedParams = await params;

    const answer = await prisma.productAnswer.findFirst({
      where: {
        id: resolvedParams.answerId,
        questionId: resolvedParams.questionId,
        question: {
          productId: resolvedParams.id,
          status: "approved",
        },
      },
    });

    if (!answer) {
      return errorResponse("Answer not found", 404);
    }

    await prisma.productAnswer.update({
      where: { id: resolvedParams.answerId },
      data: { helpfulCount: { increment: 1 } },
    });

    return successResponse({ helpful: true });
  } catch (error: unknown) {
    console.error("Mark helpful error:", error);
    return errorResponse("Failed to mark helpful", 500);
  }
}
