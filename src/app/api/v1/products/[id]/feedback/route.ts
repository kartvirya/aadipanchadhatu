import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getCurrentUser } from "@/lib/auth/utils";
import { z } from "zod";

const createFeedbackSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  content: z.string().min(10, "Feedback must be at least 10 characters").max(1000),
});

// GET /api/v1/products/[id]/feedback - Get approved feedback for a product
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

    const [feedback, total] = await Promise.all([
      prisma.productFeedback.findMany({
        where: {
          productId: resolvedParams.id,
          status: "approved",
        },
        skip,
        take: limit,
        select: {
          id: true,
          rating: true,
          content: true,
          helpfulCount: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              fullName: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.productFeedback.count({
        where: {
          productId: resolvedParams.id,
          status: "approved",
        },
      }),
    ]);

    // Calculate average rating
    const ratings = await prisma.productFeedback.findMany({
      where: {
        productId: resolvedParams.id,
        status: "approved",
        rating: { not: null },
      },
      select: {
        rating: true,
      },
    });

    const averageRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + (r.rating || 0), 0) / ratings.length
      : 0;

    return successResponse({
      feedback,
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews: ratings.length,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("Get feedback error:", error);
    return errorResponse("Failed to fetch feedback", 500);
  }
}

// POST /api/v1/products/[id]/feedback - Submit feedback for a product
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const user = await getCurrentUser();
    const body = await request.json();
    const validatedData = createFeedbackSchema.parse(body);

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: resolvedParams.id },
    });

    if (!product) {
      return errorResponse("Product not found", 404);
    }

    // Check if user has already submitted feedback for this product
    if (user) {
      const existingFeedback = await prisma.productFeedback.findFirst({
        where: {
          productId: resolvedParams.id,
          userId: user.id,
        },
      });

      if (existingFeedback) {
        return errorResponse(
          "You have already submitted feedback for this product",
          400
        );
      }
    }

    // Create feedback
    const feedback = await prisma.productFeedback.create({
      data: {
        productId: resolvedParams.id,
        userId: user?.id || null,
        rating: validatedData.rating,
        content: validatedData.content,
        status: "pending", // Requires admin approval
      },
      select: {
        id: true,
        rating: true,
        content: true,
        status: true,
        createdAt: true,
      },
    });

    return successResponse(
      { feedback },
      "Thank you for your feedback! It will be reviewed before being published.",
      201
    );
  } catch (error: any) {
    console.error("Create feedback error:", error);
    
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    
    return errorResponse("Failed to submit feedback", 500);
  }
}
