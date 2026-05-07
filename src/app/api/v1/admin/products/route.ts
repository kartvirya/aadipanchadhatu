import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { productQuerySchema, createProductSchema } from "@/lib/validations/product.schema";
import {
  getProducts,
  createProduct,
} from "@/lib/services/product.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { generateSlug } from "@/lib/utils/slug";
import { prisma } from "@/lib/db/client";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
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
      featuredProduct: searchParams.get("featuredProduct") || undefined,
    };

    const validatedQuery = productQuerySchema.parse(query);
    const result = await getProducts(
      {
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
        featuredProduct: validatedQuery.featuredProduct,
      },
      validatedQuery.page,
      validatedQuery.limit
    );

    return successResponse(result);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch products", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    // Keep local DBs without migrations working with current Prisma model.
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "public"."products"
      ADD COLUMN IF NOT EXISTS "reserved_quantity" INTEGER NOT NULL DEFAULT 0
    `);
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "public"."products"
      ADD COLUMN IF NOT EXISTS "available_quantity" INTEGER NOT NULL DEFAULT 0
    `);
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "public"."products"
      ADD COLUMN IF NOT EXISTS "free_shipping" BOOLEAN NOT NULL DEFAULT false
    `);
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "public"."products"
      ADD COLUMN IF NOT EXISTS "featured_product" BOOLEAN NOT NULL DEFAULT false
    `);

    const body = await request.json();
    const validatedData = createProductSchema.parse(body);

    // Generate slug if not provided
    const slug = validatedData.slug || generateSlug(validatedData.title);

    // Prepare product data, excluding categoryId and handling optional fields
    const productData: any = {
      sku: validatedData.sku,
      title: validatedData.title,
      slug,
      price: validatedData.price,
      stockQuantity: validatedData.stockQuantity,
      lowStockThreshold: validatedData.lowStockThreshold,
      status: validatedData.status,
      freeShipping: validatedData.freeShipping ?? false,
      featuredProduct: validatedData.featuredProduct ?? false,
    };

    // Add optional fields only if they exist
    if (validatedData.description) {
      productData.description = validatedData.description;
    }
    if (validatedData.shortDescription) {
      productData.shortDescription = validatedData.shortDescription;
    }
    if (validatedData.discountedPrice) {
      productData.discountedPrice = validatedData.discountedPrice;
    }
    if (validatedData.brand) {
      productData.brand = validatedData.brand;
    }
    if (validatedData.weight) {
      productData.weight = validatedData.weight;
    }
    if (validatedData.dimensions) {
      productData.dimensions = validatedData.dimensions;
    }
    if (validatedData.metaTitle) {
      productData.metaTitle = validatedData.metaTitle;
    }
    if (validatedData.metaDescription) {
      productData.metaDescription = validatedData.metaDescription;
    }

    // Handle category relation
    if (validatedData.categoryId) {
      productData.category = { connect: { id: validatedData.categoryId } };
    }

    const product = await createProduct(productData);

    return successResponse(product, "Product created successfully", 201);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Error creating product:", error);
    return errorResponse(error.message || "Failed to create product", 500);
  }
}
