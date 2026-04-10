import { prisma } from "@/lib/db/client";
import { Prisma } from "@prisma/client";
import { getPaginationParams, getPaginationResponse } from "@/lib/utils/pagination";

export interface ProductFilters {
  categoryId?: string;
  status?: string;
  search?: string;
  sortBy?: "price" | "createdAt" | "title" | "stockQuantity" | "soldCount";
  sortOrder?: "asc" | "desc";
  minPrice?: number;
  maxPrice?: number;
  minStock?: number;
  maxStock?: number;
  lowStock?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
  inStock?: boolean;
}

export async function getProducts(
  filters: ProductFilters = {},
  page = 1,
  limit = 20
) {
  const { page: pageNum, limit: limitNum } = getPaginationParams(page, limit);

  const where: Prisma.ProductWhereInput = {
    ...(filters.status && { status: filters.status }),
    ...(filters.categoryId && { categoryId: filters.categoryId }),
    ...(filters.search && {
      OR: [
        { title: { contains: filters.search, mode: "insensitive" } },
        { description: { contains: filters.search, mode: "insensitive" } },
        { sku: { contains: filters.search, mode: "insensitive" } },
      ],
    }),
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined) && {
      price: {
        ...(filters.minPrice !== undefined && { gte: filters.minPrice }),
        ...(filters.maxPrice !== undefined && { lte: filters.maxPrice }),
      },
    },
    ...(filters.minStock !== undefined || filters.maxStock !== undefined || filters.inStock) && {
      stockQuantity: {
        ...(filters.minStock !== undefined && { gte: filters.minStock }),
        ...(filters.maxStock !== undefined && { lte: filters.maxStock }),
        ...(filters.inStock && { gt: 0 }),
      },
    },
    ...(filters.lowStock && {
      stockQuantity: {
        lte: prisma.product.fields.lowStockThreshold,
      },
    }),
    ...(filters.dateFrom || filters.dateTo) && {
      createdAt: {
        ...(filters.dateFrom && { gte: filters.dateFrom }),
        ...(filters.dateTo && { lte: filters.dateTo }),
      },
    },
  };

  let orderBy: Prisma.ProductOrderByWithRelationInput = {};
  if (filters.sortBy) {
    const sortOrder = filters.sortOrder || "asc";
    if (filters.sortBy === "soldCount") {
      orderBy = {
        orderItems: {
          _count: sortOrder,
        },
      };
    } else {
      orderBy[filters.sortBy] = sortOrder;
    }
  } else {
    orderBy.createdAt = "desc";
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: true,
        images: {
          orderBy: { displayOrder: "asc" },
        },
      },
      orderBy,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
    prisma.product.count({ where }),
  ]);

  return getPaginationResponse(products, total, pageNum, limitNum);
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: {
        orderBy: { displayOrder: "asc" },
      },
      variants: {
        orderBy: { displayOrder: "asc" },
      },
    },
  });
}

export async function getProductBySlug(slug: string) {
  const productBySlug = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      images: {
        orderBy: { displayOrder: "asc" },
      },
      variants: {
        orderBy: { displayOrder: "asc" },
      },
    },
  });

  if (productBySlug) {
    return productBySlug;
  }

  // Fallback for legacy links that still pass product ID in slug position.
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      slug
    );

  if (!isUuid) {
    return null;
  }

  return getProductById(slug);
}

export async function createProduct(data: Prisma.ProductCreateInput) {
  return prisma.product.create({
    data,
    include: {
      category: true,
      images: true,
    },
  });
}

export async function updateProduct(
  id: string,
  data: Prisma.ProductUpdateInput
) {
  return prisma.product.update({
    where: { id },
    data,
    include: {
      category: true,
      images: {
        orderBy: { displayOrder: "asc" },
      },
    },
  });
}

export async function deleteProduct(id: string) {
  return prisma.product.delete({
    where: { id },
  });
}

export async function addProductImage(
  productId: string,
  imageUrl: string,
  altText?: string,
  isPrimary = false
) {
  // If this is primary, unset other primary images
  if (isPrimary) {
    await prisma.productImage.updateMany({
      where: { productId, isPrimary: true },
      data: { isPrimary: false },
    });
  }

  return prisma.productImage.create({
    data: {
      productId,
      imageUrl,
      altText,
      isPrimary,
    },
  });
}

export async function deleteProductImage(imageId: string) {
  return prisma.productImage.delete({
    where: { id: imageId },
  });
}

export async function updateProductImageOrder(
  imageId: string,
  displayOrder: number
) {
  return prisma.productImage.update({
    where: { id: imageId },
    data: { displayOrder },
  });
}

export async function duplicateProduct(id: string) {
  // Get the original product with all relations
  const original = await prisma.product.findUnique({
    where: { id },
    include: {
      images: {
        orderBy: { displayOrder: "asc" },
      },
      variants: {
        orderBy: { displayOrder: "asc" },
      },
    },
  });

  if (!original) {
    throw new Error("Product not found");
  }

  // Generate new SKU and slug
  const timestamp = Date.now();
  const newSku = `${original.sku}-copy-${timestamp}`;
  const newSlug = `${original.slug}-copy-${timestamp}`;

  // Create the duplicated product
  const duplicated = await prisma.product.create({
    data: {
      sku: newSku,
      title: `${original.title} (Copy)`,
      slug: newSlug,
      description: original.description,
      shortDescription: original.shortDescription,
      price: original.price,
      discountedPrice: original.discountedPrice,
      stockQuantity: 0, // Reset stock for duplicate
      lowStockThreshold: original.lowStockThreshold,
      status: "draft", // Set to draft by default
      categoryId: original.categoryId,
      brand: original.brand,
      weight: original.weight,
      dimensions: original.dimensions as any,
      metaTitle: original.metaTitle,
      metaDescription: original.metaDescription,
    },
    include: {
      category: true,
      images: true,
      variants: true,
    },
  });

  // Duplicate images
  if (original.images.length > 0) {
    await prisma.productImage.createMany({
      data: original.images.map((img, index) => ({
        productId: duplicated.id,
        imageUrl: img.imageUrl,
        altText: img.altText,
        displayOrder: img.displayOrder,
        isPrimary: index === 0, // First image is primary
      })),
    });
  }

  // Duplicate variants
  if (original.variants.length > 0) {
    await prisma.productVariant.createMany({
      data: original.variants.map((variant) => ({
        productId: duplicated.id,
        sku: `${variant.sku}-copy-${timestamp}`,
        name: variant.name,
        attributes: variant.attributes,
        price: variant.price,
        discountedPrice: variant.discountedPrice,
        stockQuantity: 0, // Reset stock for duplicate
        isDefault: variant.isDefault,
        displayOrder: variant.displayOrder,
      })),
    });
  }

  // Return the duplicated product with all relations
  return getProductById(duplicated.id);
}
