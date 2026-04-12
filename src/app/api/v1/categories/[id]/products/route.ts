import { NextRequest } from "next/server";
import { productQuerySchema } from "@/lib/validations/product.schema";
import { getProducts } from "@/lib/services/product.service";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";
import { serializeProductsForStorefront } from "@/lib/product-offers/pricing";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: resolvedParams.id },
    });

    if (!category) {
      return notFoundResponse("Category not found");
    }

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
      categoryId: resolvedParams.id,
      status: "published",
      search: searchParams.get("search") || undefined,
      sortBy: searchParams.get("sortBy") || undefined,
      sortOrder: searchParams.get("sortOrder") || undefined,
    };

    const validatedQuery = productQuerySchema.parse(query);
    const result = await getProducts(
      {
        categoryId: validatedQuery.categoryId,
        status: validatedQuery.status,
        search: validatedQuery.search,
        sortBy: validatedQuery.sortBy,
        sortOrder: validatedQuery.sortOrder,
      },
      validatedQuery.page,
      validatedQuery.limit
    );

    return successResponse({
      ...result,
      data: serializeProductsForStorefront(
        result.data as Parameters<typeof serializeProductsForStorefront>[0]
      ),
    });
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch products", 500);
  }
}
