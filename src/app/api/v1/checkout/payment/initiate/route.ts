import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";
import { createEsewaPaymentRequest, getEsewaPaymentUrl } from "@/lib/integrations/esewa/client";
import { getPublicBankTransferDetails } from "@/lib/payment/bank-transfer-config";

const paymentInitiateSchema = z.object({
  orderId: z.string().uuid(),
  paymentMethod: z.enum(["esewa", "cod", "bank_transfer"]),
  returnUrl: z.string().url().optional(),
  failureUrl: z.string().url().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, paymentMethod, returnUrl, failureUrl } = paymentInitiateSchema.parse(body);

    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    if (order.paymentStatus === "paid") {
      return errorResponse("Order is already paid", 400);
    }

    if (paymentMethod === "cod") {
      // For Cash on Delivery, just update the order status
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentMethod: "cod",
          status: "processing",
          // Keep payment status as pending for COD
        },
      });

      return successResponse({
        message: "Order confirmed with Cash on Delivery",
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentMethod: "cod",
      });
    }

    if (paymentMethod === "esewa") {
      const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
      const successRedirectUrl = returnUrl || `${baseUrl}/checkout/payment/success`;
      const failureRedirectUrl = failureUrl || `${baseUrl}/checkout/payment/failure`;

      // Create eSewa payment request
      const esewaRequest = createEsewaPaymentRequest(
        Number(order.totalAmount),
        order.id,
        successRedirectUrl,
        failureRedirectUrl
      );

      // Generate payment URL
      const paymentUrl = getEsewaPaymentUrl(esewaRequest);

      // Update order with eSewa transaction attempt
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentMethod: "esewa",
        },
      });

      return successResponse({
        paymentGateway: "esewa",
        paymentUrl,
        orderId: order.id,
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        message: "Redirect to eSewa for payment",
      });
    }

    if (paymentMethod === "bank_transfer") {
      await prisma.order.update({
        where: { id: orderId },
        data: { paymentMethod: "bank_transfer" },
      });

      return successResponse({
        paymentGateway: "bank_transfer",
        orderId: order.id,
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        bankDetails: getPublicBankTransferDetails(),
        message: "Complete payment via bank transfer using the details provided",
      });
    }

    return errorResponse("Invalid payment method", 400);
  } catch (error: any) {
    console.error("Payment initiation error:", error);
    return errorResponse(error.message || "Failed to initiate payment", 500);
  }
}