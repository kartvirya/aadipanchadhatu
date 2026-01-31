import { NextRequest } from "next/server";
import { verifyEsewaSignature } from "@/lib/integrations/esewa/client";
import { updateOrderPaymentStatus } from "@/lib/services/order.service";
import { prisma } from "@/lib/db/client";
import { redirect } from "next/navigation";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const data: Record<string, string> = {};

    formData.forEach((value, key) => {
      data[key] = value.toString();
    });

    // Verify signature
    const signature = data.signature || "";
    const isValid = verifyEsewaSignature(data, signature);

    if (!isValid) {
      return errorResponse("Invalid signature", 400);
    }

    const orderId = data.oid || data.pid || "";
    const refId = data.refId || "";
    const amount = parseFloat(data.amt || "0");

    if (!orderId) {
      return errorResponse("Order ID missing", 400);
    }

    // Verify order exists and amount matches
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    if (Number(order.totalAmount) !== amount) {
      return errorResponse("Amount mismatch", 400);
    }

    // Update order payment status
    await updateOrderPaymentStatus(orderId, "paid", refId);

    // Deduct stock on payment success
    const { deductStock } = await import("@/lib/services/inventory.service");
    const orderItems = await prisma.orderItem.findMany({
      where: { orderId },
    });

    for (const item of orderItems) {
      if (item.productId) {
        try {
          await deductStock(item.productId, item.quantity, "order", orderId);
        } catch (error) {
          console.error(`Failed to deduct stock for product ${item.productId}:`, error);
        }
      }
    }

    // Redirect to success page
    const baseUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || "http://localhost:3000";
    redirect(`${baseUrl}/orders/${orderId}?payment=success`);
  } catch (error: any) {
    return errorResponse(error.message || "Payment verification failed", 500);
  }
}

export async function GET(request: NextRequest) {
  // Handle GET request (eSewa sometimes redirects with GET)
  return POST(request);
}
