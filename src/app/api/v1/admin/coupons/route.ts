import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { createCouponSchema, updateCouponSchema } from "@/lib/validations/coupon.schema";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const couponsQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 20)),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
    };

    const validatedQuery = couponsQuerySchema.parse(query);
    const { page, limit } = validatedQuery;

    const [coupons, total] = await Promise.all([
      prisma.coupon.findMany({
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.coupon.count(),
    ]);

    return successResponse({
      data: coupons,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch coupons", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const validatedData = createCouponSchema.parse(body);

    const coupon = await prisma.coupon.create({
      data: {
        code: validatedData.code,
        discountType: validatedData.discountType,
        discountValue: validatedData.discountValue,
        minimumAmount: validatedData.minimumAmount ?? undefined,
        maximumDiscount: validatedData.maximumDiscount ?? undefined,
        usageLimit: validatedData.usageLimit ?? undefined,
        isActive: validatedData.isActive ?? true,
        validFrom: new Date(validatedData.validFrom),
        validUntil: new Date(validatedData.validUntil),
      },
    });

    return successResponse(coupon, "Coupon created successfully", 201);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to create coupon", 500);
  }
}
