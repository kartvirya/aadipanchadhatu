import { NextRequest } from "next/server";
import { blogQuerySchema } from "@/lib/validations/blog.schema";
import { getBlogs } from "@/lib/services/blog.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
      categoryId: searchParams.get("categoryId") || undefined,
      status: "published", // Only published blogs for public API
      search: searchParams.get("search") || undefined,
    };

    const validatedQuery = blogQuerySchema.parse(query);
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
