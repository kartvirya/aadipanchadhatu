import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { blogQuerySchema, createBlogSchema } from "@/lib/validations/blog.schema";
import { getBlogs, createBlog } from "@/lib/services/blog.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { generateSlug } from "@/lib/utils/slug";

export async function GET(request: NextRequest) {
  try {
    // Check authentication directly (avoid redirect in API routes)
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
      categoryId: searchParams.get("categoryId") || undefined,
      authorId: searchParams.get("authorId") || undefined,
      status: searchParams.get("status") || undefined,
      isFeatured: searchParams.get("isFeatured") || undefined,
      search: searchParams.get("search") || undefined,
      sortBy: searchParams.get("sortBy") || undefined,
      sortOrder: searchParams.get("sortOrder") || undefined,
      minViews: searchParams.get("minViews") || undefined,
      maxViews: searchParams.get("maxViews") || undefined,
      dateFrom: searchParams.get("dateFrom") || undefined,
      dateTo: searchParams.get("dateTo") || undefined,
      publishedDateFrom: searchParams.get("publishedDateFrom") || undefined,
      publishedDateTo: searchParams.get("publishedDateTo") || undefined,
    };

    const validatedQuery = blogQuerySchema.parse(query);
    const result = await getBlogs(
      {
        categoryId: validatedQuery.categoryId,
        authorId: validatedQuery.authorId,
        status: validatedQuery.status,
        isFeatured: validatedQuery.isFeatured,
        search: validatedQuery.search,
        sortBy: validatedQuery.sortBy,
        sortOrder: validatedQuery.sortOrder,
        minViews: validatedQuery.minViews,
        maxViews: validatedQuery.maxViews,
        dateFrom: validatedQuery.dateFrom,
        dateTo: validatedQuery.dateTo,
        publishedDateFrom: validatedQuery.publishedDateFrom,
        publishedDateTo: validatedQuery.publishedDateTo,
      },
      validatedQuery.page,
      validatedQuery.limit
    );

    return successResponse(result);
  } catch (error: any) {
    console.error("Error fetching blogs:", error);
    return errorResponse(error.message || "Failed to fetch blogs", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication directly (avoid redirect in API routes)
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const body = await request.json();
    const validatedData = createBlogSchema.parse(body);

    // Generate slug if not provided
    const slug = validatedData.slug || generateSlug(validatedData.title);

    const blog = await createBlog({
      ...validatedData,
      title: validatedData.title ?? "",
      slug,
      authorId: session.user.id,
      sections: validatedData.sections,
    });

    return successResponse(blog, "Blog created successfully", 201);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Error creating blog:", error);
    return errorResponse(error.message || "Failed to create blog", 500);
  }
}
