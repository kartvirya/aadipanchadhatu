import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const pid = searchParams.get("pid"); // Order ID

    if (pid) {
      // Update order status to failed
      await prisma.order.update({
        where: { id: pid },
        data: {
          paymentStatus: "failed",
          paymentDetails: {
            error: "Payment cancelled by user",
          },
        },
      });
    }

    // Redirect back to checkout with error message
    return NextResponse.redirect(
      new URL("/checkout?error=payment_cancelled", request.url)
    );
  } catch (error: any) {
    console.error("eSewa failure handler error:", error);
    return NextResponse.redirect(
      new URL("/checkout?error=server_error", request.url)
    );
  }
}
