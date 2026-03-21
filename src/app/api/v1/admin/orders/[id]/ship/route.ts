import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { getOrderById, updateOrderTracking } from "@/lib/services/order.service";
import { createShipment } from "@/lib/integrations/elitelogistics/client";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";

export async function POST(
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

    if (order.status === "shipped" || order.status === "delivered") {
      return errorResponse("Order is already shipped", 400);
    }

    // Calculate total weight from order items
    let totalWeight = 0;
    for (const item of order.items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId || "" },
      });
      if (product?.weight) {
        totalWeight += Number(product.weight) * item.quantity;
      } else {
        totalWeight += 0.5 * item.quantity; // Default 0.5kg per item
      }
    }

    // Create shipment
    const shipment = await createShipment({
      orderId: order.id,
      weight: totalWeight,
      origin: {
        name: "SB Vision",
        phone: process.env.WAREHOUSE_PHONE || process.env.COMPANY_PHONE || "+977-9800000000",
        addressLine1: "Your Warehouse Address",
        city: "Kathmandu",
        postalCode: "44600",
        country: "Nepal",
      },
      destination: order.shippingAddress as any,
      items: order.items.map((item) => ({
        name: (item.productSnapshot as any)?.title || "Product",
        quantity: item.quantity,
        value: Number(item.unitPrice),
      })),
    });

    // Update order with tracking info
    await updateOrderTracking(order.id, shipment.trackingId, shipment.status);

    // Update order status to shipped
    await prisma.order.update({
      where: { id: order.id },
      data: { status: "shipped" },
    });

    return successResponse(shipment, "Shipment created successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to create shipment", 500);
  }
}
