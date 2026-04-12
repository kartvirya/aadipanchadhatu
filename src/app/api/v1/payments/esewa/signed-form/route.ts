import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import {
  createEsewaPaymentRequest,
  getEsewaV2FormData,
  isEsewaConfigured,
} from "@/lib/integrations/esewa/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

/**
 * Returns signed eSewa ePay v2 form data for the given order.
 * Used by Checkout to submit payment form to eSewa.
 */
export async function POST(request: NextRequest) {
  try {
    if (!isEsewaConfigured()) {
      return errorResponse(
        "eSewa is not configured: set ESEWA_MERCHANT_ID or NEXT_PUBLIC_ESEWA_MERCHANT_CODE and ESEWA_SECRET_KEY. For sandbox use EPAYTEST with the UAT secret from eSewa docs; production needs live credentials and ESEWA_ENVIRONMENT=production.",
        503
      );
    }

    const body = await request.json();
    const orderId = body?.orderId;

    if (!orderId || typeof orderId !== "string") {
      return errorResponse("orderId is required", 400);
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    if (order.paymentStatus === "paid") {
      return errorResponse("Order is already paid", 400);
    }

    const baseUrl =
      process.env.NEXTAUTH_URL ||
      process.env.APP_URL ||
      (request.headers.get("x-forwarded-proto") && request.headers.get("host")
        ? `${request.headers.get("x-forwarded-proto")}://${request.headers.get("host")}`
        : "http://localhost:3000");

    const successUrl = `${baseUrl}/api/v1/payments/esewa/success`;
    const failureUrl = `${baseUrl}/api/v1/payments/esewa/failure`;

    const amount = Number(order.totalAmount) || 0;
    if (amount <= 0) {
      return errorResponse("Invalid order amount", 400);
    }

    const esewaRequest = createEsewaPaymentRequest(
      amount,
      orderId,
      successUrl,
      failureUrl
    );

    const { action, fields } = getEsewaV2FormData(esewaRequest);

    return successResponse({
      action,
      fields,
      orderId,
    });
  } catch (error: unknown) {
    console.error("eSewa signed-form error:", error);
    return errorResponse(
      error instanceof Error ? error.message : "Failed to generate payment form",
      500
    );
  }
}
