import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

// GET /api/v1/admin/feedback - List all feedback with filters
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status"); // pending, approved, rejected
    const productId = searchParams.get("productId");

    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (productId) {
      where.productId = productId;
    }

    const [feedback, total] = await Promise.all([
      prisma.productFeedback.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          rating: true,
          content: true,
          status: true,
          createdAt: true,
          product: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.productFeedback.count({ where }),
    ]);

    return successResponse({
      feedback,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return errorResponse(
        error.message,
        error.message === "Unauthorized" ? 401 : 403
      );
    }
    return errorResponse("Failed to fetch feedback", 500);
  }
}
