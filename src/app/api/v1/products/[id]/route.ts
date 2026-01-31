import { NextRequest } from "next/server";
import { getProductById } from "@/lib/services/product.service";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const product = await getProductById(resolvedParams.id);

    if (!product) {
      return notFoundResponse("Product not found");
    }

    return successResponse(product);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch product", 500);
  }
}
