import { z } from "zod";

export const discountTypeSchema = z.enum(["percentage", "fixed_price"]);

export const createProductOfferSchema = z
  .object({
    productId: z.string().uuid(),
    discountType: discountTypeSchema,
    percentOff: z.number().positive().max(100).optional(),
    salePrice: z.number().positive().optional(),
    startsAt: z.string().datetime().optional().nullable(),
    endsAt: z.string().datetime().optional().nullable(),
    title: z.string().max(160).optional().nullable(),
    isActive: z.boolean().optional().default(true),
    sortOrder: z.number().int().min(0).optional().default(0),
  })
  .superRefine((data, ctx) => {
    if (data.discountType === "percentage") {
      if (data.percentOff == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "percentOff is required for percentage offers",
          path: ["percentOff"],
        });
      }
    }
    if (data.discountType === "fixed_price") {
      if (data.salePrice == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "salePrice is required for fixed price offers",
          path: ["salePrice"],
        });
      }
    }
    if (data.startsAt && data.endsAt) {
      if (new Date(data.endsAt) < new Date(data.startsAt)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "endsAt must be after startsAt",
          path: ["endsAt"],
        });
      }
    }
  });

export const updateProductOfferSchema = z
  .object({
    discountType: discountTypeSchema.optional(),
    percentOff: z.number().positive().max(100).optional(),
    salePrice: z.number().positive().optional(),
    startsAt: z.string().datetime().optional().nullable(),
    endsAt: z.string().datetime().optional().nullable(),
    title: z.string().max(160).optional().nullable(),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
  })
  .partial();
