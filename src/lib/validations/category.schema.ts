import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional().nullable(),
  parentId: z.string().uuid().optional().nullable(),
  imageUrl: z.string().refine(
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
  displayOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
  isPopular: z.boolean().default(false),
});

export const updateCategorySchema = createCategorySchema.partial();
