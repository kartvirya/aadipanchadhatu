import { prisma } from "@/lib/db/client";
import { Prisma } from "@prisma/client";
import { getPaginationParams, getPaginationResponse } from "@/lib/utils/pagination";
import { generateSlug } from "@/lib/utils/slug";

function normalizeSlugFromUrl(slug: string): string {
  let s = slug.trim();
  try {
    s = decodeURIComponent(s);
  } catch {
    /* keep as-is */
  }
  return s.trim().replace(/\+/g, " ");
}

const productPdpInclude = {
  category: true,
  images: {
    orderBy: { displayOrder: "asc" as const },
  },
  variants: {
    orderBy: { displayOrder: "asc" as const },
  },
  productOffer: true,
} satisfies Prisma.ProductInclude;

export interface ProductFilters {
  categoryId?: string;
  status?: string;
  search?: string;
  brand?: string;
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
  /** Only products with at least one line item on a paid, non-cancelled order */
  hasPaidSales?: boolean;
  /** Compatibility filter; DB column exists before Prisma client regeneration. */
  featuredProduct?: boolean;
}

const paidOrderForSales: Prisma.OrderWhereInput = {
  paymentStatus: "paid",
  status: { not: "cancelled" },
};

function buildProductListingWhere(
  filters: ProductFilters
): Prisma.ProductWhereInput {
  return {
    ...(filters.status && { status: filters.status }),
    ...(filters.categoryId && { categoryId: filters.categoryId }),
    ...(filters.search && {
      OR: [
        { title: { contains: filters.search, mode: "insensitive" } },
        { description: { contains: filters.search, mode: "insensitive" } },
        { sku: { contains: filters.search, mode: "insensitive" } },
      ],
    }),
    ...(filters.brand && {
      brand: { equals: filters.brand, mode: "insensitive" },
    }),
    ...((filters.minPrice !== undefined || filters.maxPrice !== undefined) && {
      price: {
        ...(filters.minPrice !== undefined && { gte: filters.minPrice }),
        ...(filters.maxPrice !== undefined && { lte: filters.maxPrice }),
      },
    }),
    ...((filters.minStock !== undefined ||
      filters.maxStock !== undefined ||
      filters.inStock) && {
      stockQuantity: {
        ...(filters.minStock !== undefined && { gte: filters.minStock }),
        ...(filters.maxStock !== undefined && { lte: filters.maxStock }),
        ...(filters.inStock && { gt: 0 }),
      },
    }),
    ...(filters.lowStock && {
      stockQuantity: {
        lte: prisma.product.fields.lowStockThreshold,
      },
    }),
    ...((filters.dateFrom || filters.dateTo) && {
      createdAt: {
        ...(filters.dateFrom && { gte: filters.dateFrom }),
        ...(filters.dateTo && { lte: filters.dateTo }),
      },
    }),
  };
}

async function getFeaturedProductIds(
  featuredValue: boolean
): Promise<string[] | null> {
  // Column may exist in DB before Prisma client is regenerated.
  const columnRows = await prisma.$queryRaw<Array<{ column_name: string }>>`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'products'
      AND column_name = 'featured_product'
  `;

  if (!columnRows.length) return null;

  const rows = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT id
    FROM public.products
    WHERE featured_product = ${featuredValue}
  `;
  return rows.map((r) => r.id);
}

async function getProductsRankedByPaidSales(
  filters: ProductFilters,
  pageNum: number,
  limitNum: number,
  featuredIds?: string[] | null
) {
  const listingWhere = buildProductListingWhere(filters);
  if (Array.isArray(featuredIds)) {
    (listingWhere as Prisma.ProductWhereInput).id = {
      in: featuredIds.length > 0 ? featuredIds : ["__no_featured_products__"],
    };
  }

  const grouped = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: {
      productId: { not: null },
      order: paidOrderForSales,
      product: listingWhere,
    },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    skip: (pageNum - 1) * limitNum,
    take: Math.max(limitNum * 25, 50),
  });

  const rankedIds = grouped
    .map((g) => g.productId)
    .filter((id): id is string => Boolean(id));

  if (rankedIds.length === 0) {
    return getPaginationResponse([], 0, pageNum, limitNum);
  }

  const [productsUnordered, total] = await Promise.all([
    prisma.product.findMany({
      where: {
        id: { in: rankedIds },
        ...listingWhere,
      },
      include: {
        category: true,
        images: {
          orderBy: { displayOrder: "asc" },
        },
        productOffer: true,
      },
    }),
    prisma.product.count({
      where: {
        ...listingWhere,
        orderItems: {
          some: {
            order: paidOrderForSales,
          },
        },
      },
    }),
  ]);

  const ordered = rankedIds
    .map((id) => productsUnordered.find((p) => p.id === id))
    .filter((p): p is (typeof productsUnordered)[number] => Boolean(p));

  const pageSlice = ordered.slice(0, limitNum);
  const enriched = await enrichProductsWithReviewStats(pageSlice);

  return getPaginationResponse(enriched, total, pageNum, limitNum);
}

/** Merge approved rating stats into products for listing cards (one grouped query). */
export async function enrichProductsWithReviewStats<T extends { id: string }>(
  products: T[]
): Promise<(T & { reviewCount: number; averageRating: number | null })[]> {
  if (products.length === 0) {
    return [];
  }

  const aggregates = await prisma.productFeedback.groupBy({
    by: ["productId"],
    where: {
      productId: { in: products.map((p) => p.id) },
      status: "approved",
      rating: { not: null },
    },
    _avg: { rating: true },
    _count: { _all: true },
  });

  const map = new Map(
    aggregates.map((a) => [
      a.productId,
      {
        count: a._count._all,
        avg:
          a._avg.rating != null
            ? Math.round(Number(a._avg.rating) * 10) / 10
            : null,
      },
    ])
  );

  return products.map((p) => {
    const s = map.get(p.id);
    return {
      ...p,
      reviewCount: s?.count ?? 0,
      averageRating: s?.avg ?? null,
    };
  });
}

export async function getProducts(
  filters: ProductFilters = {},
  page = 1,
  limit = 20
) {
  const { page: pageNum, limit: limitNum } = getPaginationParams(page, limit);
  const featuredIds =
    filters.featuredProduct === undefined
      ? null
      : await getFeaturedProductIds(filters.featuredProduct);

  if (filters.featuredProduct === true && featuredIds === null) {
    return getPaginationResponse([], 0, pageNum, limitNum);
  }

  if (filters.hasPaidSales && filters.sortBy === "soldCount") {
    return getProductsRankedByPaidSales(filters, pageNum, limitNum, featuredIds);
  }

  const where: Prisma.ProductWhereInput = {
    ...buildProductListingWhere(filters),
    ...(Array.isArray(featuredIds) && {
      id: { in: featuredIds.length > 0 ? featuredIds : ["__no_featured_products__"] },
    }),
    ...(filters.hasPaidSales && {
      orderItems: {
        some: {
          order: paidOrderForSales,
        },
      },
    }),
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
        productOffer: true,
      },
      orderBy,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
    prisma.product.count({ where }),
  ]);

  const enriched = await enrichProductsWithReviewStats(products);

  return getPaginationResponse(enriched, total, pageNum, limitNum);
}

/** Max IDs returned in one "select all matching" admin request (avoids huge payloads). */
export const ADMIN_PRODUCT_BULK_SELECT_CAP = 15_000;

/**
 * All product IDs matching the same filters as the admin list (for bulk select across pages).
 */
export async function getAdminProductSelectionIds(filters: ProductFilters = {}) {
  const featuredIds =
    filters.featuredProduct === undefined
      ? null
      : await getFeaturedProductIds(filters.featuredProduct);

  const where: Prisma.ProductWhereInput = {
    ...buildProductListingWhere(filters),
    ...(Array.isArray(featuredIds) && {
      id: { in: featuredIds.length > 0 ? featuredIds : ["__no_featured_products__"] },
    }),
    ...(filters.hasPaidSales && {
      orderItems: {
        some: {
          order: paidOrderForSales,
        },
      },
    }),
  };

  const total = await prisma.product.count({ where });

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (filters.sortBy && filters.sortBy !== "soldCount") {
    const sortOrder = filters.sortOrder || "desc";
    orderBy = { [filters.sortBy]: sortOrder } as Prisma.ProductOrderByWithRelationInput;
  }

  const rows = await prisma.product.findMany({
    where,
    select: { id: true },
    orderBy,
    take: ADMIN_PRODUCT_BULK_SELECT_CAP,
  });

  const ids = rows.map((r) => r.id);
  return {
    ids,
    total,
    truncated: total > ids.length,
    cap: ADMIN_PRODUCT_BULK_SELECT_CAP,
  };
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
      productOffer: true,
    },
  });
}

export async function getProductBySlug(slug: string) {
  const raw = normalizeSlugFromUrl(slug);
  if (!raw) {
    return null;
  }

  // 1) Exact DB slug (e.g. reiciendis-provident)
  let product = await prisma.product.findUnique({
    where: { slug: raw },
    include: productPdpInclude,
  });
  if (product) {
    return product;
  }

  // 2) URL looks like a title ("Reiciendis provident") → same rules as generateSlug()
  const canonical = generateSlug(raw);
  if (canonical && canonical !== raw) {
    product = await prisma.product.findUnique({
      where: { slug: canonical },
      include: productPdpInclude,
    });
    if (product) {
      return product;
    }
  }

  // 3) Case-only mismatch (Reiciendis-Provident vs reiciendis-provident)
  product = await prisma.product.findFirst({
    where: { slug: { equals: raw, mode: "insensitive" } },
    include: productPdpInclude,
  });
  if (product) {
    return product;
  }

  if (canonical) {
    product = await prisma.product.findFirst({
      where: { slug: { equals: canonical, mode: "insensitive" } },
      include: productPdpInclude,
    });
    if (product) {
      return product;
    }
  }

  // 4) Legacy links that used the product title instead of slug
  if (raw.length >= 2) {
    product = await prisma.product.findFirst({
      where: { title: { equals: raw, mode: "insensitive" } },
      orderBy: { createdAt: "asc" },
      include: productPdpInclude,
    });
    if (product) {
      return product;
    }
  }

  // 5) Product UUID in the [slug] segment
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      raw
    );

  if (!isUuid) {
    return null;
  }

  return getProductById(raw);
}

type ProductPayloadWithShipping = {
  freeShipping?: boolean;
  featuredProduct?: boolean;
};

function splitFreeShipping<T extends ProductPayloadWithShipping>(
  data: T
): {
  rest: Omit<T, "freeShipping" | "featuredProduct">;
  freeShipping?: boolean;
  hasFreeShipping: boolean;
  featuredProduct?: boolean;
  hasFeaturedProduct: boolean;
} {
  const hasFreeShipping = Object.prototype.hasOwnProperty.call(data, "freeShipping");
  const hasFeaturedProduct = Object.prototype.hasOwnProperty.call(data, "featuredProduct");
  const { freeShipping, featuredProduct, ...rest } = data;
  return { rest, freeShipping, hasFreeShipping, featuredProduct, hasFeaturedProduct };
}

export async function createProduct(data: Prisma.ProductCreateInput) {
  const { rest, freeShipping, hasFreeShipping, featuredProduct, hasFeaturedProduct } = splitFreeShipping(
    data as Prisma.ProductCreateInput & ProductPayloadWithShipping
  );

  const product = await prisma.product.create({
    data: rest as Prisma.ProductCreateInput,
    include: {
      category: true,
      images: true,
    },
  });

  if (hasFreeShipping) {
    await prisma.$executeRaw`
      UPDATE products SET free_shipping = ${Boolean(freeShipping)}
      WHERE id = ${product.id}
    `;
  }
  if (hasFeaturedProduct) {
    await prisma.$executeRaw`
      UPDATE products SET featured_product = ${Boolean(featuredProduct)}
      WHERE id = ${product.id}
    `;
  }

  return {
    ...product,
    freeShipping: freeShipping ?? false,
    featuredProduct: featuredProduct ?? false,
  };
}

export async function updateProduct(
  id: string,
  data: Prisma.ProductUpdateInput
) {
  const { rest, freeShipping, hasFreeShipping, featuredProduct, hasFeaturedProduct } = splitFreeShipping(
    data as Prisma.ProductUpdateInput & ProductPayloadWithShipping
  );

  const product = await prisma.product.update({
    where: { id },
    data: rest as Prisma.ProductUpdateInput,
    include: {
      category: true,
      images: {
        orderBy: { displayOrder: "asc" },
      },
    },
  });

  if (hasFreeShipping) {
    await prisma.$executeRaw`
      UPDATE products SET free_shipping = ${Boolean(freeShipping)}
      WHERE id = ${id}
    `;
  }
  if (hasFeaturedProduct) {
    await prisma.$executeRaw`
      UPDATE products SET featured_product = ${Boolean(featuredProduct)}
      WHERE id = ${id}
    `;
  }

  if (hasFreeShipping || hasFeaturedProduct) {
    return {
      ...product,
      ...(hasFreeShipping ? { freeShipping: Boolean(freeShipping) } : {}),
      ...(hasFeaturedProduct ? { featuredProduct: Boolean(featuredProduct) } : {}),
    };
  }
  return product;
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
