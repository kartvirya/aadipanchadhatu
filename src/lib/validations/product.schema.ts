import { z } from "zod";

export const createProductSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  price: z.number().positive("Price must be positive"),
  discountedPrice: z.number().positive().optional(),
  stockQuantity: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(10),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  categoryId: z.string().uuid().optional().nullable(),
  brand: z.string().optional(),
  freeShipping: z.boolean().optional().default(false),
  featuredProduct: z.boolean().optional().default(false),
  weight: z.number().positive().optional(),
  dimensions: z
    .object({
      length: z.number().positive(),
      width: z.number().positive(),
      height: z.number().positive(),
    })
    .optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 20)),
  categoryId: z.string().uuid().optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  search: z.string().optional(),
  brand: z.string().optional(),
  sortBy: z.enum(["price", "createdAt", "title", "stockQuantity", "soldCount"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  minPrice: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  maxPrice: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  minStock: z.string().optional().transform((val) => (val ? parseInt(val) : undefined)),
  maxStock: z.string().optional().transform((val) => (val ? parseInt(val) : undefined)),
  lowStock: z
    .string()
    .optional()
    .transform((val) => (val === "true" ? true : val === "false" ? false : undefined)),
  dateFrom: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  dateTo: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  inStock: z.string().optional().transform((val) => val === 'true' ? true : val === 'false' ? false : undefined),
  hasPaidSales: z
    .string()
    .optional()
    .transform((val) => (val === "true" ? true : val === "false" ? false : undefined)),
  featuredProduct: z
    .string()
    .optional()
    .transform((val) => (val === "true" ? true : val === "false" ? false : undefined)),
});
