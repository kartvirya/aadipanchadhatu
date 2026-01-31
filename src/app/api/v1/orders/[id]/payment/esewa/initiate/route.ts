import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/utils";
import { getOrderById, updateOrderPaymentStatus } from "@/lib/services/order.service";
import { createEsewaPaymentRequest, getEsewaPaymentUrl } from "@/lib/integrations/esewa/client";
import { successResponse, errorResponse, notFoundResponse, forbiddenResponse } from "@/lib/utils/api-response";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const user = await requireAuth();
    const order = await getOrderById(resolvedParams.id);

    if (!order) {
      return notFoundResponse("Order not found");
    }

    if (order.userId !== user.id) {
      return forbiddenResponse("You don't have access to this order");
    }

    if (order.paymentStatus === "paid") {
      return errorResponse("Order is already paid", 400);
    }

    if (order.paymentMethod !== "esewa") {
      return errorResponse("Invalid payment method", 400);
    }

    const baseUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || "http://localhost:3000";
    const successUrl = `${baseUrl}/api/v1/payments/esewa/success`;
    const failureUrl = `${baseUrl}/api/v1/payments/esewa/failure`;

    const paymentRequest = createEsewaPaymentRequest(
      Number(order.totalAmount),
      order.id,
      successUrl,
      failureUrl
    );

    const paymentUrl = getEsewaPaymentUrl(paymentRequest);

    return successResponse({ paymentUrl, orderId: order.id });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to initiate payment", 500);
  }
}
