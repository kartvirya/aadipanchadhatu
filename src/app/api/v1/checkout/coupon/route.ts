import { NextRequest } from "next/server";
import { applyCouponSchema } from "@/lib/validations/coupon.schema";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, amount } = body;

    if (!code || !amount) {
      return errorResponse("Coupon code and amount are required", 400);
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      return errorResponse("Invalid coupon code", 404);
    }

    if (!coupon.isActive) {
      return errorResponse("Coupon is not active", 400);
    }

    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validUntil) {
      return errorResponse("Coupon has expired", 400);
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return errorResponse("Coupon usage limit reached", 400);
    }

    if (coupon.minimumAmount && amount < Number(coupon.minimumAmount)) {
      return errorResponse(
        `Minimum order amount is NPR ${coupon.minimumAmount}`,
        400
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === "percentage") {
      discountAmount = (amount * Number(coupon.discountValue)) / 100;
      if (coupon.maximumDiscount) {
        discountAmount = Math.min(discountAmount, Number(coupon.maximumDiscount));
      }
    } else {
      discountAmount = Number(coupon.discountValue);
    }

    return successResponse({
      code: coupon.code,
      discountAmount,
      discountType: coupon.discountType,
    });
  } catch (error: any) {
    return errorResponse(error.message || "Failed to apply coupon", 500);
  }
}
