import { NextRequest } from "next/server";
import { getBlogById, incrementBlogViews } from "@/lib/services/blog.service";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const blog = await getBlogById(resolvedParams.id);

    if (!blog) {
      return notFoundResponse("Blog not found");
    }

    // Only return published blogs for public API
    if (blog.status !== "published") {
      return notFoundResponse("Blog not found");
    }

    // Increment views
    await incrementBlogViews(resolvedParams.id);

    return successResponse(blog);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch blog", 500);
  }
}
