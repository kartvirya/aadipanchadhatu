import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/utils";
import { getOrderById, updateOrderStatus } from "@/lib/services/order.service";
import { restoreStock } from "@/lib/services/inventory.service";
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

    // Only allow cancellation of pending or processing orders
    if (order.status !== "pending" && order.status !== "processing") {
      return errorResponse("Order cannot be cancelled", 400);
    }

    // Restore stock for each item
    for (const item of order.items) {
      if (item.productId) {
        try {
          await restoreStock(
            item.productId,
            item.quantity,
            "order",
            order.id
          );
        } catch (error) {
          // Log error but continue
          console.error(`Failed to restore stock for product ${item.productId}:`, error);
        }
      }
    }

    // Update order status
    await updateOrderStatus(resolvedParams.id, "cancelled");

    return successResponse(null, "Order cancelled successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to cancel order", 500);
  }
}
