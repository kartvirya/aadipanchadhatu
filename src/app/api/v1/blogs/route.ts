import { NextRequest } from "next/server";
import { blogQuerySchema } from "@/lib/validations/blog.schema";
import { getBlogs } from "@/lib/services/blog.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
      categoryId:
        searchParams.get("categoryId") ||
        searchParams.get("category") ||
        undefined,
      status: "published", // Only published blogs for public API
      search: searchParams.get("search") || undefined,
    };

    const incomingCategory = query.categoryId;
    let resolvedCategoryId = incomingCategory;
    // Support category slug in public URL while service expects category UUID.
    if (incomingCategory && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(incomingCategory)) {
      const category = await prisma.blogCategory.findUnique({
        where: { slug: incomingCategory },
        select: { id: true },
      });
      resolvedCategoryId = category?.id;
    }

    const validatedQuery = blogQuerySchema.parse({
      ...query,
      categoryId: resolvedCategoryId,
    });
    const result = await getBlogs(
      {
        categoryId: validatedQuery.categoryId,
        status: validatedQuery.status,
        search: validatedQuery.search,
      },
      validatedQuery.page,
      validatedQuery.limit
    );

    return successResponse(result);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch blogs", 500);
  }
}
