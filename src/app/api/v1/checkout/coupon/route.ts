import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, amount } = body;

    if (!code || amount === undefined || amount === null) {
      return errorResponse("Coupon code and amount are required", 400);
    }

    const normalizedCode = String(code).trim().toUpperCase();
    const orderAmount = Number(amount);

    if (!normalizedCode) {
      return errorResponse("Coupon code and amount are required", 400);
    }
    if (!Number.isFinite(orderAmount) || orderAmount <= 0) {
      return errorResponse("Invalid order amount", 400);
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: normalizedCode },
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

    if (coupon.minimumAmount && orderAmount < Number(coupon.minimumAmount)) {
      return errorResponse(
        `Minimum order amount is NPR ${coupon.minimumAmount}`,
        400
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === "percentage") {
      discountAmount = (orderAmount * Number(coupon.discountValue)) / 100;
      if (coupon.maximumDiscount) {
        discountAmount = Math.min(discountAmount, Number(coupon.maximumDiscount));
      }
    } else {
      discountAmount = Number(coupon.discountValue);
    }
    discountAmount = Math.min(discountAmount, orderAmount);

    return successResponse({
      code: coupon.code,
      discountAmount,
      discountType: coupon.discountType,
    });
  } catch (error: any) {
    return errorResponse(error.message || "Failed to apply coupon", 500);
  }
}
