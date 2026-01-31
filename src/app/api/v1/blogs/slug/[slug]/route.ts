import { NextRequest } from "next/server";
import { getBlogBySlug, incrementBlogViews } from "@/lib/services/blog.service";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await Promise.resolve(params);
    const searchParams = request.nextUrl.searchParams;
    const isPreview = searchParams.get("preview") === "true";
    
    const blog = await getBlogBySlug(slug);

    if (!blog) {
      return notFoundResponse("Blog not found");
    }

    // Only return published blogs for public API, unless it's a preview
    if (blog.status !== "published" && !isPreview) {
      return notFoundResponse("Blog not found");
    }

    // Only increment views for published blogs (not previews)
    if (blog.status === "published" && blog.id && !isPreview) {
      await incrementBlogViews(blog.id);
    }

    return successResponse(blog);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch blog", 500);
  }
}
