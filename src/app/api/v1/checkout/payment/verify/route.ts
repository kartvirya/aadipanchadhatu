import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";
import { verifyEsewaPayment } from "@/lib/integrations/esewa/client";

const paymentVerifySchema = z.object({
  orderId: z.string().uuid(),
  refId: z.string().optional(), // eSewa reference ID
  oid: z.string().optional(), // eSewa order ID (transaction UUID)
  amt: z.string().optional(), // Amount from eSewa
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, refId, oid, amt } = paymentVerifySchema.parse(body);

    // Get order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    if (order.paymentStatus === "paid") {
      return successResponse({
        message: "Payment already verified",
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentStatus: "paid",
      });
    }

    // For eSewa payment verification
    if (order.paymentMethod === "esewa" && refId) {
      // Verify with eSewa API
      const verificationResult = await verifyEsewaPayment(
        orderId,
        order.totalAmount.toString(),
        refId
      );
      
      if (verificationResult.success) {
        // Update order as paid
        const updatedOrder = await prisma.order.update({
          where: { id: orderId },
          data: {
            paymentStatus: "paid",
            status: "processing",
            esewaTransactionId: refId,
          },
        });

        // Clear user's cart after successful payment
        if (order.userId) {
          await prisma.cartItem.deleteMany({
            where: {
              cart: {
                userId: order.userId,
              },
            },
          });
        }

        return successResponse({
          message: "Payment verified successfully",
          orderId: updatedOrder.id,
          orderNumber: updatedOrder.orderNumber,
          paymentStatus: "paid",
          transactionId: refId,
        });
      } else {
        // Payment verification failed
        await prisma.order.update({
          where: { id: orderId },
          data: {
            paymentStatus: "failed",
          },
        });

        return errorResponse(verificationResult.message || "Payment verification failed", 400);
      }
    }

    return errorResponse("Invalid payment verification request", 400);
  } catch (error: any) {
    console.error("Payment verification error:", error);
    return errorResponse(error.message || "Failed to verify payment", 500);
  }
}