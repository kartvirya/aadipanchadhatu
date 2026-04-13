import { z } from "zod";

const urlOrPath = z
  .string()
  .refine((val) => {
    if (!val) return true;
    try {
      new URL(val);
      return true;
    } catch {
      return val.startsWith("/");
    }
  }, { message: "Invalid logo URL" })
  .optional()
  .nullable();

export const createBrandSchema = z.object({
  name: z.string().min(1, "Name is required").max(120, "Name is too long"),
  slug: z.string().min(1, "Slug is required").max(160, "Slug is too long"),
  description: z.string().optional().nullable(),
  logoUrl: urlOrPath,
  displayOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const updateBrandSchema = createBrandSchema.partial();
