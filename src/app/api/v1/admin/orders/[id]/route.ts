import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { updateOrderStatusSchema } from "@/lib/validations/order.schema";
import { getOrderById, updateOrderStatus } from "@/lib/services/order.service";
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

    return successResponse(order);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch order", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    const body = await request.json();
    const validatedData = updateOrderStatusSchema.parse(body);

    const order = await updateOrderStatus(
      resolvedParams.id,
      validatedData.status,
      validatedData.paymentStatus
    );

    return successResponse(order, "Order status updated successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update order", 500);
  }
}
