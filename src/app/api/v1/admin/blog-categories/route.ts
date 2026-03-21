import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { createCategorySchema, updateCategorySchema } from "@/lib/validations/category.schema";
import { generateSlug } from "@/lib/utils/slug";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const categories = await prisma.blogCategory.findMany({
      include: {
        _count: {
          select: { blogs: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return successResponse(categories);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch categories", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const validatedData = createCategorySchema.parse(body);

    const slug = validatedData.slug || generateSlug(validatedData.name);

    const category = await prisma.blogCategory.create({
      data: {
        name: validatedData.name,
        slug,
        description: validatedData.description ?? undefined,
      },
    });

    return successResponse(category, "Category created successfully", 201);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to create category", 500);
  }
}
