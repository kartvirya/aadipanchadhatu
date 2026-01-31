import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/utils";
import { getOrderById } from "@/lib/services/order.service";
import { successResponse, errorResponse, notFoundResponse, forbiddenResponse } from "@/lib/utils/api-response";

export async function GET(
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

    // Users can only view their own orders
    if (order.userId !== user.id) {
      return forbiddenResponse("You don't have access to this order");
    }

    return successResponse(order);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch order", 500);
  }
}
