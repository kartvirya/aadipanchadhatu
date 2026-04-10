import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { z } from "zod";

const updateOrderStatusSchema = z.object({
  status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]),
  trackingNumber: z.string().optional(),
  notes: z.string().optional(),
});

function canManageOrderStatus(role: string | undefined): boolean {
  return role === "admin" || role === "staff";
}

/**
 * @route PATCH /api/v1/orders/[id]/status
 * @desc Update order fulfillment status (admin / staff only)
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    if (!canManageOrderStatus(session.user.role)) {
      return errorResponse("Only staff can update order status", 403);
    }

    const orderId = resolvedParams.id;
    const body = await req.json();
    const validated = updateOrderStatusSchema.parse(body);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    const updateData: {
      status: string;
      eliteLogisticsTrackingId?: string;
      notes?: string;
    } = {
      status: validated.status,
    };

    if (validated.trackingNumber) {
      updateData.eliteLogisticsTrackingId = validated.trackingNumber;
    }

    if (validated.notes) {
      updateData.notes = validated.notes;
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (updatedOrder.user?.email) {
      const { sendTransactionalEmail } = await import("@/lib/email/mailer");
      await sendTransactionalEmail({
        to: updatedOrder.user.email,
        subject: `Order ${updatedOrder.orderNumber} is now ${validated.status}`,
        text: `Hi ${updatedOrder.user.fullName || "customer"},\n\nYour order ${updatedOrder.orderNumber} status has been updated to: ${validated.status}.\n\nThank you for shopping with us.`,
      });
      if (updatedOrder.user.id) {
        const { notifyUser } = await import("@/lib/notifications/user-notification");
        await notifyUser(updatedOrder.user.id, {
          type: "order",
          title: `Order ${validated.status}`,
          message: `Order ${updatedOrder.orderNumber} is now ${validated.status}.`,
          link: `/my-account`,
        });
      }
    }

    return successResponse(
      {
        message: "Order status updated successfully",
        order: updatedOrder,
      },
      undefined,
      200
    );
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return errorResponse("Validation failed", 400, error.errors);
    }

    console.error("Update order status error:", error);
    const msg = error instanceof Error ? error.message : "Failed to update order status";
    return errorResponse(msg, 500);
  }
}
