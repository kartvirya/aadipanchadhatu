import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getCurrentUser } from "@/lib/auth/utils";
import { z } from "zod";

const askQuestionSchema = z.object({
  question: z.string().min(10, "Question must be at least 10 characters").max(500),
});

// GET /api/v1/products/[id]/questions - List approved questions with answers
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const [questions, total] = await Promise.all([
      prisma.productQuestion.findMany({
        where: {
          productId: resolvedParams.id,
          status: "approved",
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, fullName: true },
          },
          answers: {
            where: { answer: { not: "" } },
            orderBy: { createdAt: "asc" },
            include: {
              user: {
                select: { id: true, fullName: true },
              },
            },
          },
        },
      }),
      prisma.productQuestion.count({
        where: {
          productId: resolvedParams.id,
          status: "approved",
        },
      }),
    ]);

    return successResponse({
      questions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    console.error("Get questions error:", error);
    return errorResponse("Failed to fetch questions", 500);
  }
}

// POST /api/v1/products/[id]/questions - Ask a question
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const user = await getCurrentUser();
    const body = await request.json();
    const { question } = askQuestionSchema.parse(body);

    const product = await prisma.product.findUnique({
      where: { id: resolvedParams.id },
    });

    if (!product) {
      return errorResponse("Product not found", 404);
    }

    const q = await prisma.productQuestion.create({
      data: {
        productId: resolvedParams.id,
        userId: user?.id || null,
        question,
        status: "pending",
      },
      select: {
        id: true,
        question: true,
        status: true,
        createdAt: true,
      },
    });

    return successResponse(
      { question: q },
      "Your question has been submitted. It will be published after review.",
      201
    );
  } catch (error: unknown) {
    console.error("Ask question error:", error);
    if (error instanceof z.ZodError) {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse("Failed to submit question", 500);
  }
}
