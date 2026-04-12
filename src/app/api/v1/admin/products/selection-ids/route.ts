import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { productQuerySchema } from "@/lib/validations/product.schema";
import { getAdminProductSelectionIds } from "@/lib/services/product.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

/**
 * GET — returns all product IDs matching list filters (for "select all" across pages).
 * Query params mirror GET /api/v1/admin/products (except page/limit).
 */
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: "1",
      limit: "1",
      categoryId: searchParams.get("categoryId") || undefined,
      status: searchParams.get("status") || undefined,
      search: searchParams.get("search") || undefined,
      sortBy: searchParams.get("sortBy") || undefined,
      sortOrder: searchParams.get("sortOrder") || undefined,
      minPrice: searchParams.get("minPrice") || undefined,
      maxPrice: searchParams.get("maxPrice") || undefined,
      minStock: searchParams.get("minStock") || undefined,
      maxStock: searchParams.get("maxStock") || undefined,
      lowStock: searchParams.get("lowStock") || undefined,
      dateFrom: searchParams.get("dateFrom") || undefined,
      dateTo: searchParams.get("dateTo") || undefined,
      hasPaidSales: searchParams.get("hasPaidSales") || undefined,
    };

    const validatedQuery = productQuerySchema.parse(query);

    const result = await getAdminProductSelectionIds({
      categoryId: validatedQuery.categoryId,
      status: validatedQuery.status,
      search: validatedQuery.search,
      sortBy: validatedQuery.sortBy,
      sortOrder: validatedQuery.sortOrder,
      minPrice: validatedQuery.minPrice,
      maxPrice: validatedQuery.maxPrice,
      minStock: validatedQuery.minStock,
      maxStock: validatedQuery.maxStock,
      lowStock: validatedQuery.lowStock,
      dateFrom: validatedQuery.dateFrom,
      dateTo: validatedQuery.dateTo,
      hasPaidSales: validatedQuery.hasPaidSales,
    });

    return successResponse(result);
  } catch (error: unknown) {
    const err = error as { message?: string };
    if (err.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(err.message || "Failed to fetch selection ids", 500);
  }
}
