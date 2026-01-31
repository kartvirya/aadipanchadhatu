import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { updateBlogSchema } from "@/lib/validations/blog.schema";
import { getBlogById, updateBlog, deleteBlog } from "@/lib/services/blog.service";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication directly (avoid redirect in API routes)
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const { id } = await Promise.resolve(params);
    const blog = await getBlogById(id);

    if (!blog) {
      return notFoundResponse("Blog not found");
    }

    return successResponse(blog);
  } catch (error: any) {
    console.error("Error fetching blog:", error);
    return errorResponse(error.message || "Failed to fetch blog", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication directly (avoid redirect in API routes)
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const { id } = await Promise.resolve(params);
    const body = await request.json();
    const validatedData = updateBlogSchema.parse(body);

    const blog = await updateBlog(id, validatedData);

    return successResponse(blog, "Blog updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Error updating blog:", error);
    return errorResponse(error.message || "Failed to update blog", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication directly (avoid redirect in API routes)
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const { id } = await Promise.resolve(params);
    await deleteBlog(id);

    return successResponse(null, "Blog deleted successfully");
  } catch (error: any) {
    console.error("Error deleting blog:", error);
    return errorResponse(error.message || "Failed to delete blog", 500);
  }
}
