import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAdmin();
    const { id } = await params;

    const result = await prisma.$transaction(async (tx) => {
      const transfer = await tx.inventoryTransfer.findUnique({ where: { id } });
      if (!transfer) throw new Error("Transfer not found");
      if (transfer.status !== "pending") {
        throw new Error("Only pending transfers can be completed");
      }

      const fromStock = await tx.inventoryStock.findUnique({
        where: {
          productId_locationId: {
            productId: transfer.productId,
            locationId: transfer.fromLocationId,
          },
        },
      });
      if (!fromStock || fromStock.availableQuantity < transfer.quantity) {
        throw new Error("Insufficient stock in source location");
      }

      await tx.inventoryStock.update({
        where: {
          productId_locationId: {
            productId: transfer.productId,
            locationId: transfer.fromLocationId,
          },
        },
        data: {
          onHandQuantity: { decrement: transfer.quantity },
          availableQuantity: { decrement: transfer.quantity },
        },
      });

      await tx.inventoryStock.upsert({
        where: {
          productId_locationId: {
            productId: transfer.productId,
            locationId: transfer.toLocationId,
          },
        },
        update: {
          onHandQuantity: { increment: transfer.quantity },
          availableQuantity: { increment: transfer.quantity },
        },
        create: {
          productId: transfer.productId,
          locationId: transfer.toLocationId,
          onHandQuantity: transfer.quantity,
          reservedQuantity: 0,
          availableQuantity: transfer.quantity,
        },
      });

      await tx.inventoryTransfer.update({
        where: { id: transfer.id },
        data: {
          status: "completed",
          completedAt: new Date(),
          completedById: user.id,
        },
      });

      return transfer;
    });

    return successResponse(result, "Transfer completed successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    return errorResponse(error.message || "Failed to complete transfer", 500);
  }
}
