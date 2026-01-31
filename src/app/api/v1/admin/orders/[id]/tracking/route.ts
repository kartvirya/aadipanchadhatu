import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { getOrderById } from "@/lib/services/order.service";
import { getTrackingInfo } from "@/lib/integrations/elitelogistics/client";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    const order = await getOrderById(resolvedParams.id);

    if (!order) {
      return notFoundResponse("Order not found");
    }

    if (!order.eliteLogisticsTrackingId) {
      return errorResponse("No tracking ID found for this order", 400);
    }

    const tracking = await getTrackingInfo(order.eliteLogisticsTrackingId);

    return successResponse(tracking);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch tracking info", 500);
  }
}
