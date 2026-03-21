import { NextRequest, NextResponse } from "next/server";
import {
  verifyEsewaPayment,
  verifyEsewaV2ResponseSignature,
} from "@/lib/integrations/esewa/client";
import { updateOrderPaymentStatus } from "@/lib/services/order.service";
import { prisma } from "@/lib/db/client";
import { errorResponse } from "@/lib/utils/api-response";

const baseUrl = () =>
  process.env.NEXTAUTH_URL || process.env.APP_URL || "http://localhost:3000";

function redirect(path: string) {
  return NextResponse.redirect(new URL(path, baseUrl()));
}

// In-memory cache for duplicate payment prevention (consider Redis for production)
const processedPayments = new Map<string, { timestamp: number; success: boolean }>();
const DUPLICATE_CHECK_TIMEOUT = 10 * 60 * 1000; // 10 minutes

// Clean up old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of Array.from(processedPayments.entries())) {
    if (now - value.timestamp > DUPLICATE_CHECK_TIMEOUT) {
      processedPayments.delete(key);
    }
  }
}, 5 * 60 * 1000); // Clean every 5 minutes

/** Parse eSewa v2 success response from Base64 `data` query param */
function parseV2Response(request: NextRequest): {
  orderId: string;
  refId: string;
  amount: string;
  verified: boolean;
} | null {
  const url = new URL(request.url);
  const dataB64 = url.searchParams.get("data");
  if (!dataB64) return null;

  try {
    const json = JSON.parse(
      Buffer.from(dataB64, "base64").toString("utf-8")
    ) as Record<string, unknown>;

    const status = String(json.status || "");
    const transactionCode = String(json.transaction_code || "");
    const transactionUuid = String(json.transaction_uuid || "");
    const totalAmount = String(json.total_amount ?? "");
    const signature = String(json.signature || "");

    if (status !== "COMPLETE" || !transactionCode || !transactionUuid) {
      return null;
    }

    const verified = verifyEsewaV2ResponseSignature(json, signature);
    return {
      orderId: transactionUuid,
      refId: transactionCode,
      amount: totalAmount,
      verified,
    };
  } catch {
    return null;
  }
}

/** Parse legacy eSewa v1 success params (oid/pid, refId, amt) */
function parseLegacyParams(request: NextRequest): {
  orderId: string;
  refId: string;
  amount: string;
} {
  const url = new URL(request.url);
  return {
    orderId: url.searchParams.get("oid") || url.searchParams.get("pid") || "",
    refId: url.searchParams.get("refId") || "",
    amount: url.searchParams.get("amt") || "0",
  };
}

export async function GET(request: NextRequest) {
  try {
    // eSewa v2: data query param (Base64)
    const v2 = parseV2Response(request);
    if (v2) {
      if (!v2.verified) {
        console.error("eSewa v2 response signature verification failed");
        return redirect("/checkout?error=verification_failed");
      }
      return await handlePaymentSuccess(
        request,
        v2.orderId,
        v2.refId,
        v2.amount,
        true
      );
    }

    // Legacy v1 params
    const { orderId, refId, amount } = parseLegacyParams(request);
    return await handlePaymentSuccess(request, orderId, refId, amount, false);
  } catch (error: unknown) {
    console.error("eSewa success GET error:", error);
    return redirect("/checkout?error=payment_failed");
  }
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("form")) {
      const formData = await request.formData();
      const dataB64 = formData.get("data")?.toString();
      if (dataB64) {
        const v2 = (() => {
          try {
            const json = JSON.parse(
              Buffer.from(dataB64, "base64").toString("utf-8")
            ) as Record<string, unknown>;
            const status = String(json.status || "");
            const transactionCode = String(json.transaction_code || "");
            const transactionUuid = String(json.transaction_uuid || "");
            const totalAmount = String(json.total_amount ?? "");
            const signature = String(json.signature || "");
            if (status !== "COMPLETE" || !transactionCode || !transactionUuid)
              return null;
            const verified = verifyEsewaV2ResponseSignature(json, signature);
            return {
              orderId: transactionUuid,
              refId: transactionCode,
              amount: totalAmount,
              verified,
            };
          } catch {
            return null;
          }
        })();
        if (v2?.verified) {
          return await handlePaymentSuccess(
            request,
            v2.orderId,
            v2.refId,
            v2.amount,
            true
          );
        }
      }
      const orderId = (
        formData.get("oid") ||
        formData.get("pid") ||
        ""
      ).toString();
      const refId = formData.get("refId")?.toString() || "";
      const amount = formData.get("amt")?.toString() || "0";
      return await handlePaymentSuccess(
        request,
        orderId,
        refId,
        amount,
        false
      );
    }

    const { orderId, refId, amount } = parseLegacyParams(request);
    return await handlePaymentSuccess(request, orderId, refId, amount, false);
  } catch (error: unknown) {
    console.error("eSewa success POST error:", error);
    return NextResponse.json(
      errorResponse("Payment verification failed"),
      { status: 500 }
    );
  }
}

async function handlePaymentSuccess(
  _request: NextRequest,
  orderId: string,
  refId: string,
  amount: string,
  fromV2: boolean
) {
  if (!orderId || !refId || !amount) {
    console.error("Invalid payment parameters:", { orderId, refId, amount });
    return redirect("/checkout?error=invalid_payment");
  }

  // Idempotency check: prevent duplicate payment processing
  const paymentKey = `${orderId}-${refId}`;
  const existing = processedPayments.get(paymentKey);
  if (existing) {
    console.log(`Duplicate payment callback detected for ${paymentKey}, redirecting to success`);
    if (existing.success) {
      return redirect(`/order-success?orderId=${orderId}`);
    } else {
      return redirect("/checkout?error=payment_already_failed");
    }
  }

  // Mark as processing to prevent duplicates
  processedPayments.set(paymentKey, { timestamp: Date.now(), success: false });

  try {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      console.error(`Order not found: ${orderId}`);
      return redirect("/checkout?error=order_not_found");
    }

    // If already paid, just redirect to success
    if (order.paymentStatus === "paid") {
      console.log(`Order ${orderId} already paid, redirecting to success`);
      processedPayments.set(paymentKey, { timestamp: Date.now(), success: true });
      return redirect(`/order-success?orderId=${orderId}`);
    }

    // Verify amount matches (security check)
    const expectedAmount = Number(order.totalAmount);
    const receivedAmount = Number(amount);
    if (Math.abs(expectedAmount - receivedAmount) > 0.01) { // Allow for minor decimal differences
      console.error(`Amount mismatch for order ${orderId}: expected ${expectedAmount}, received ${receivedAmount}`);
      await prisma.order.update({
        where: { id: orderId },
        data: { 
          paymentStatus: "failed",
          notes: `Amount mismatch: expected ${expectedAmount}, received ${receivedAmount}`
        },
      });
      return redirect("/checkout?error=amount_mismatch");
    }

    // v2: signature already verified. v1: call transrec verification
    if (!fromV2) {
      console.log(`Verifying eSewa v1 payment for order ${orderId}`);
      const verification = await verifyEsewaPayment(orderId, amount, refId);
      if (!verification.success) {
        console.error(`eSewa verification failed for order ${orderId}:`, verification.message);
        await prisma.order.update({
          where: { id: orderId },
          data: { 
            paymentStatus: "failed",
            notes: `Verification failed: ${verification.message}`
          },
        });
        return redirect("/checkout?error=verification_failed");
      }
    }

    // Update payment status and process order
    console.log(`Processing successful payment for order ${orderId}`);
    await updateOrderPaymentStatus(orderId, "paid", refId);

    // Update order status to processing
    await prisma.order.update({
      where: { id: orderId },
      data: { 
        status: "processing",
        notes: `Payment successful via eSewa ${fromV2 ? 'v2' : 'v1'}. RefId: ${refId}`
      },
    });

    // Deduct stock for order items
    const { deductStock, deductVariantStock } = await import("@/lib/services/inventory.service");
    const orderItems = await prisma.orderItem.findMany({ where: { orderId } });
    
    for (const item of orderItems) {
      try {
        const snap = item.productSnapshot as { variantId?: string };
        if (snap?.variantId) {
          await deductVariantStock(snap.variantId, item.quantity, "order", orderId);
        } else if (item.productId) {
          await deductStock(item.productId, item.quantity, "order", orderId);
        }
      } catch (err) {
        console.error(`Failed to deduct stock for order item ${item.id}:`, err);
        // Don't fail the whole payment for stock issues, just log
      }
    }

    // TODO: Send confirmation email/notification here

    // Mark as successfully processed
    processedPayments.set(paymentKey, { timestamp: Date.now(), success: true });
    
    console.log(`✅ Payment processed successfully for order ${orderId}`);
    return redirect(`/order-success?orderId=${orderId}`);

  } catch (error) {
    console.error(`Payment processing error for order ${orderId}:`, error);
    
    // Mark as failed
    processedPayments.set(paymentKey, { timestamp: Date.now(), success: false });
    
    try {
      await prisma.order.update({
        where: { id: orderId },
        data: { 
          paymentStatus: "failed",
          notes: `Payment processing error: ${error instanceof Error ? error.message : 'Unknown error'}`
        },
      });
    } catch (updateError) {
      console.error(`Failed to update order status:`, updateError);
    }
    
    return redirect("/checkout?error=payment_processing_failed");
  }
}
