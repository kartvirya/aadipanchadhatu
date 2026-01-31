import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { updateOrderTracking } from "@/lib/services/order.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { trackingId, status, location } = body;

    if (!trackingId) {
      return errorResponse("Tracking ID is required", 400);
    }

    // Find order by tracking ID
    const order = await prisma.order.findFirst({
      where: { eliteLogisticsTrackingId: trackingId },
    });

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    // Update order tracking status
    await updateOrderTracking(order.id, trackingId, status);

    // Update order status based on logistics status
    if (status === "delivered") {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: "delivered" },
      });
    }

    return successResponse({ message: "Webhook processed successfully" });
  } catch (error: any) {
    return errorResponse(error.message || "Failed to process webhook", 500);
  }
}
