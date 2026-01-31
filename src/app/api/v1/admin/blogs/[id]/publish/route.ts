import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { updateBlog } from "@/lib/services/blog.service";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";
import { getBlogById } from "@/lib/services/blog.service";

export async function POST(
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

    const updated = await updateBlog(id, {
      status: "published",
    });

    return successResponse(updated, "Blog published successfully");
  } catch (error: any) {
    console.error("Error publishing blog:", error);
    return errorResponse(error.message || "Failed to publish blog", 500);
  }
}
