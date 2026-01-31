import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const oid = searchParams.get("oid"); // Order ID
    const amt = searchParams.get("amt"); // Amount
    const refId = searchParams.get("refId"); // eSewa reference ID

    if (!oid || !amt || !refId) {
      return NextResponse.redirect(
        new URL("/checkout?error=invalid_payment", request.url)
      );
    }

    // Verify payment with eSewa API
    const verificationUrl = "https://uat.esewa.com.np/epay/transrec";
    const verificationParams = new URLSearchParams({
      amt: amt,
      rid: refId,
      pid: oid,
      scd: process.env.NEXT_PUBLIC_ESEWA_MERCHANT_CODE || "EPAYTEST",
    });

    const verificationResponse = await fetch(
      `${verificationUrl}?${verificationParams}`,
      { method: "GET" }
    );

    const verificationText = await verificationResponse.text();

    // eSewa returns XML with <response_code>Success</response_code> on successful verification
    if (
      verificationText.includes("<response_code>Success</response_code>") ||
      verificationText.includes("Success")
    ) {
      // Update order status in database
      await prisma.order.update({
        where: { id: oid },
        data: {
          paymentStatus: "paid",
          paymentMethod: "esewa",
          paymentDetails: {
            esewaRefId: refId,
            amount: parseFloat(amt),
            verifiedAt: new Date(),
          },
        },
      });

      // Redirect to success page
      return NextResponse.redirect(
        new URL(`/order-success?orderId=${oid}`, request.url)
      );
    } else {
      // Payment verification failed
      await prisma.order.update({
        where: { id: oid },
        data: {
          paymentStatus: "failed",
          paymentDetails: {
            esewaRefId: refId,
            error: "Verification failed",
          },
        },
      });

      return NextResponse.redirect(
        new URL("/checkout?error=verification_failed", request.url)
      );
    }
  } catch (error: any) {
    console.error("eSewa success handler error:", error);
    return NextResponse.redirect(
      new URL("/checkout?error=server_error", request.url)
    );
  }
}
