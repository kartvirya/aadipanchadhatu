import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

// GET /api/v1/admin/feedback/[id] - Get feedback details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    const feedback = await prisma.productFeedback.findUnique({
      where: { id: resolvedParams.id },
      select: {
        id: true,
        rating: true,
        content: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            images: {
              where: { isPrimary: true },
              take: 1,
              select: { imageUrl: true },
            },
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
    });

    if (!feedback) {
      return errorResponse("Feedback not found", 404);
    }

    return successResponse({ feedback });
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

// PATCH /api/v1/admin/feedback/[id] - Update feedback status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    const body = await request.json();

    const updateSchema = z.object({
      status: z.enum(["pending", "approved", "rejected"]),
    });

    const validatedData = updateSchema.parse(body);

    const feedback = await prisma.productFeedback.update({
      where: { id: resolvedParams.id },
      data: {
        status: validatedData.status,
      },
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    });

    return successResponse(
      { feedback },
      `Feedback ${validatedData.status} successfully`
    );
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return errorResponse(
        error.message,
        error.message === "Unauthorized" ? 401 : 403
      );
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    if (error.code === "P2025") {
      return errorResponse("Feedback not found", 404);
    }
    return errorResponse("Failed to update feedback", 500);
  }
}

// DELETE /api/v1/admin/feedback/[id] - Delete feedback
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    await prisma.productFeedback.delete({
      where: { id: resolvedParams.id },
    });

    return successResponse(null, "Feedback deleted successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return errorResponse(
        error.message,
        error.message === "Unauthorized" ? 401 : 403
      );
    }
    if (error.code === "P2025") {
      return errorResponse("Feedback not found", 404);
    }
    return errorResponse("Failed to delete feedback", 500);
  }
}
