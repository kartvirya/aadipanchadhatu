import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getCurrentUser } from "@/lib/auth/utils";
import { z } from "zod";

const answerSchema = z.object({
  answer: z.string().min(1, "Answer is required").max(2000),
});

// POST /api/v1/admin/products/[id]/questions/[questionId]/answer - Admin adds answer
export async function POST(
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
    const { answer } = answerSchema.parse(body);

    const question = await prisma.productQuestion.findFirst({
      where: {
        id: resolvedParams.questionId,
        productId: resolvedParams.id,
      },
    });

    if (!question) {
      return errorResponse("Question not found", 404);
    }

    const created = await prisma.productAnswer.create({
      data: {
        questionId: resolvedParams.questionId,
        userId: user.id,
        answer,
      },
      select: {
        id: true,
        answer: true,
        createdAt: true,
        user: { select: { fullName: true } },
      },
    });

    // Optionally approve the question when answering
    await prisma.productQuestion.update({
      where: { id: resolvedParams.questionId },
      data: { status: "approved" },
    });

    return successResponse(created, "Answer added", 201);
  } catch (error: unknown) {
    console.error("Add answer error:", error);
    if (error instanceof z.ZodError) {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse("Failed to add answer", 500);
  }
}
