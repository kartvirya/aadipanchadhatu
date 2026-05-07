import { NextRequest, NextResponse } from "next/server";
import { productQuerySchema } from "@/lib/validations/product.schema";
import { getProducts } from "@/lib/services/product.service";
import { errorResponse } from "@/lib/utils/api-response";
import { serializeProductsForStorefront } from "@/lib/product-offers/pricing";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sortParam = searchParams.get("sort") || undefined;
    const sortByFromSort =
      sortParam?.startsWith("-") ? sortParam.slice(1) : sortParam;
    const sortOrderFromSort = sortParam?.startsWith("-") ? "desc" : "asc";
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
      categoryId: searchParams.get("categoryId") || undefined,
      status: searchParams.get("status") || "published",
      search: searchParams.get("search") || undefined,
      brand: searchParams.get("brand") || undefined,
      sortBy: searchParams.get("sortBy") || sortByFromSort || undefined,
      sortOrder:
        searchParams.get("sortOrder") ||
        (sortByFromSort ? sortOrderFromSort : undefined),
      minPrice: searchParams.get("minPrice") || undefined,
      maxPrice: searchParams.get("maxPrice") || undefined,
      minStock: searchParams.get("minStock") || undefined,
      maxStock: searchParams.get("maxStock") || undefined,
      dateFrom: searchParams.get("dateFrom") || undefined,
      dateTo: searchParams.get("dateTo") || undefined,
      inStock: searchParams.get("inStock") || undefined,
      hasPaidSales: searchParams.get("hasPaidSales") || undefined,
      featuredProduct: searchParams.get("featuredProduct") || undefined,
    };

    const validatedQuery = productQuerySchema.parse(query);
    const result = await getProducts(
      {
        categoryId: validatedQuery.categoryId,
        status: validatedQuery.status,
        search: validatedQuery.search,
        brand: validatedQuery.brand,
        sortBy: validatedQuery.sortBy,
        sortOrder: validatedQuery.sortOrder,
        minPrice: validatedQuery.minPrice,
        maxPrice: validatedQuery.maxPrice,
        minStock: validatedQuery.minStock,
        maxStock: validatedQuery.maxStock,
        dateFrom: validatedQuery.dateFrom,
        dateTo: validatedQuery.dateTo,
        inStock: validatedQuery.inStock,
        hasPaidSales: validatedQuery.hasPaidSales,
        featuredProduct: validatedQuery.featuredProduct,
      },
      validatedQuery.page,
      validatedQuery.limit
    );

    const data = serializeProductsForStorefront(result.data as Parameters<typeof serializeProductsForStorefront>[0]);

    return NextResponse.json({
      success: true,
      data,
      pagination: result.pagination,
    });
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch products", 500);
  }
}
