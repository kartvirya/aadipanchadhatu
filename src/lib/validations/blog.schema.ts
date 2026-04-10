import { z } from "zod";

const blogSectionSchema = z.object({
  id: z.string(),
  type: z.enum(["text", "image", "gallery", "video", "code", "quote"]),
  data: z.record(z.any()),
});

export const createBlogSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  excerpt: z.string().optional().nullable(),
  content: z.string().optional().nullable(), // Can be HTML string or JSON sections
  sections: z.array(blogSectionSchema).optional(), // New: section-based content
  featuredImage: z.string().refine(
    (val) => {
      if (!val) return true; // Optional
      try {
        new URL(val); // Check if it's a valid absolute URL
        return true;
      } catch {
        return val.startsWith('/'); // Or if it's a valid relative path
      }
    },
    { message: "Invalid url" }
  ).optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  scheduledPublishAt: z.string().datetime().optional().nullable(),
  isFeatured: z.boolean().default(false),
  tags: z.array(z.string()).optional(),
  relatedPostIds: z.array(z.string().uuid()).optional(),
  categoryIds: z.array(z.string().uuid()).optional(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
});

export const updateBlogSchema = createBlogSchema.partial();

export const blogQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 20)),
  categoryId: z.string().uuid().optional(),
  authorId: z.string().uuid().optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  isFeatured: z
    .string()
    .optional()
    .transform((val) =>
      val === undefined ? undefined : val === "true"
    ),
  search: z.string().optional(),
  sortBy: z.enum(["title", "createdAt", "publishedAt", "views", "readingTime"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  minViews: z.string().optional().transform((val) => (val ? parseInt(val) : undefined)),
  maxViews: z.string().optional().transform((val) => (val ? parseInt(val) : undefined)),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  publishedDateFrom: z.string().optional(),
  publishedDateTo: z.string().optional(),
});
