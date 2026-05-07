import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { updateProductSchema } from "@/lib/validations/product.schema";
import {
  getProductById,
  updateProduct,
  deleteProduct,
} from "@/lib/services/product.service";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
} from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";
import { hasAdvancedInventoryColumns } from "@/lib/inventory/schemaSupport";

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
    const product = await getProductById(id);

    if (!product) {
      return notFoundResponse("Product not found");
    }

    return successResponse(product);
  } catch (error: any) {
    console.error("Error fetching product:", error);
    return errorResponse(error.message || "Failed to fetch product", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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
    const advanced = await hasAdvancedInventoryColumns();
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
    const validatedData = updateProductSchema.parse(body);

    // Prepare update data, excluding categoryId
    const updateData: any = {};
    
    if (validatedData.sku !== undefined) updateData.sku = validatedData.sku;
    if (validatedData.title !== undefined) updateData.title = validatedData.title;
    if (validatedData.slug !== undefined) updateData.slug = validatedData.slug;
    if (validatedData.description !== undefined) updateData.description = validatedData.description;
    if (validatedData.shortDescription !== undefined) updateData.shortDescription = validatedData.shortDescription;
    if (validatedData.price !== undefined) updateData.price = validatedData.price;
    if (validatedData.discountedPrice !== undefined) updateData.discountedPrice = validatedData.discountedPrice;
    if (validatedData.stockQuantity !== undefined) updateData.stockQuantity = validatedData.stockQuantity;
    if (validatedData.lowStockThreshold !== undefined) updateData.lowStockThreshold = validatedData.lowStockThreshold;
    if (validatedData.status !== undefined) updateData.status = validatedData.status;
    if (validatedData.brand !== undefined) updateData.brand = validatedData.brand;
    if (validatedData.freeShipping !== undefined)
      updateData.freeShipping = validatedData.freeShipping;
    if (validatedData.featuredProduct !== undefined)
      updateData.featuredProduct = validatedData.featuredProduct;
    if (validatedData.weight !== undefined) updateData.weight = validatedData.weight;
    if (validatedData.dimensions !== undefined) updateData.dimensions = validatedData.dimensions;
    if (validatedData.metaTitle !== undefined) updateData.metaTitle = validatedData.metaTitle;
    if (validatedData.metaDescription !== undefined) updateData.metaDescription = validatedData.metaDescription;

    if (validatedData.categoryId !== undefined) {
      updateData.category = validatedData.categoryId
        ? { connect: { id: validatedData.categoryId } }
        : { disconnect: true };
    }

    if (advanced && validatedData.stockQuantity !== undefined) {
      const existing = await prisma.product.findUnique({
        where: { id },
        select: { reservedQuantity: true },
      });
      const reserved = existing?.reservedQuantity ?? 0;
      if (validatedData.stockQuantity < reserved) {
        return errorResponse(
          `Stock quantity cannot be below reserved quantity (${reserved})`,
          400
        );
      }
      updateData.availableQuantity = validatedData.stockQuantity - reserved;
    }

    let product;
    try {
      product = await updateProduct(id, updateData);
    } catch (error: any) {
      if (
        error?.code === "P2022" &&
        String(error?.meta?.column || "").includes("available_quantity")
      ) {
        delete updateData.availableQuantity;
        product = await updateProduct(id, updateData);
      } else {
        throw error;
      }
    }

    return successResponse(product, "Product updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Error updating product:", error);
    return errorResponse(error.message || "Failed to update product", 500);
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
    await deleteProduct(id);

    return successResponse(null, "Product deleted successfully");
  } catch (error: any) {
    console.error("Error deleting product:", error);
    return errorResponse(error.message || "Failed to delete product", 500);
  }
}
