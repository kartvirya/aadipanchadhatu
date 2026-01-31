import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { updateCategorySchema } from "@/lib/validations/category.schema";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    const category = await prisma.blogCategory.findUnique({
      where: { id: resolvedParams.id },
    });

    if (!category) {
      return notFoundResponse("Category not found");
    }

    return successResponse(category);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch category", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    const body = await request.json();
    const validatedData = updateCategorySchema.parse(body);

    const category = await prisma.blogCategory.update({
      where: { id: resolvedParams.id },
      data: validatedData,
    });

    return successResponse(category, "Category updated successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update category", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    await prisma.blogCategory.delete({
      where: { id: resolvedParams.id },
    });

    return successResponse(null, "Category deleted successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to delete category", 500);
  }
}
