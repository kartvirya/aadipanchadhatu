import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { duplicateProduct } from "@/lib/services/product.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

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
    const duplicated = await duplicateProduct(id);

    return successResponse(duplicated, "Product duplicated successfully", 201);
  } catch (error: any) {
    console.error("Error duplicating product:", error);
    return errorResponse(error.message || "Failed to duplicate product", 500);
  }
}
