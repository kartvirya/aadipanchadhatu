import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const createTransferSchema = z.object({
  productId: z.string().uuid(),
  fromLocationId: z.string().uuid(),
  toLocationId: z.string().uuid(),
  quantity: z.number().int().positive(),
  notes: z.string().optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    const transfers = await prisma.inventoryTransfer.findMany({
      include: {
        product: { select: { id: true, title: true, sku: true } },
        fromLocation: { select: { id: true, name: true, code: true } },
        toLocation: { select: { id: true, name: true, code: true } },
        createdBy: { select: { id: true, fullName: true, email: true } },
        completedBy: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return successResponse(transfers);
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    return errorResponse(error.message || "Failed to fetch transfers", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin();
    const body = await request.json();
    const validated = createTransferSchema.parse(body);
    if (validated.fromLocationId === validated.toLocationId) {
      return errorResponse("From and to locations must be different", 400);
    }

    const transfer = await prisma.inventoryTransfer.create({
      data: {
        productId: validated.productId,
        fromLocationId: validated.fromLocationId,
        toLocationId: validated.toLocationId,
        quantity: validated.quantity,
        notes: validated.notes,
        createdById: user.id,
      },
    });
    return successResponse(transfer, "Transfer created successfully", 201);
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    if (error.name === "ZodError") return errorResponse("Validation error", 400, error.errors);
    return errorResponse(error.message || "Failed to create transfer", 500);
  }
}
