import { NextRequest } from "next/server";
import { getProductBySlug } from "@/lib/services/product.service";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";
import { serializeProductForStorefront } from "@/lib/product-offers/pricing";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const resolvedParams = await params;
    const product = await getProductBySlug(resolvedParams.slug);

    if (!product || product.status !== "published") {
      return notFoundResponse("Product not found");
    }

    return successResponse(
      serializeProductForStorefront(product as Parameters<typeof serializeProductForStorefront>[0])
    );
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch product", 500);
  }
}
