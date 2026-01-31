import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { updateCouponSchema } from "@/lib/validations/coupon.schema";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    const coupon = await prisma.coupon.findUnique({
      where: { id: resolvedParams.id },
    });

    if (!coupon) {
      return notFoundResponse("Coupon not found");
    }

    return successResponse(coupon);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch coupon", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    const body = await request.json();
    const validatedData = updateCouponSchema.parse(body);

    const updateData: any = { ...validatedData };
    if (validatedData.validFrom) {
      updateData.validFrom = new Date(validatedData.validFrom);
    }
    if (validatedData.validUntil) {
      updateData.validUntil = new Date(validatedData.validUntil);
    }

    const coupon = await prisma.coupon.update({
      where: { id: resolvedParams.id },
      data: updateData,
    });

    return successResponse(coupon, "Coupon updated successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update coupon", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    await prisma.coupon.delete({
      where: { id: resolvedParams.id },
    });

    return successResponse(null, "Coupon deleted successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to delete coupon", 500);
  }
}
