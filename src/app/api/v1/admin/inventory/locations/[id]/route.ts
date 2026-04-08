import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  code: z.string().min(1).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const location = await prisma.inventoryLocation.findUnique({
      where: { id },
      include: {
        stocks: {
          include: {
            product: {
              select: { id: true, title: true, sku: true },
            },
          },
        },
      },
    });
    if (!location) return notFoundResponse("Location not found");
    return successResponse(location);
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    return errorResponse(error.message || "Failed to fetch location", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const validated = updateSchema.parse(body);
    const location = await prisma.inventoryLocation.update({
      where: { id },
      data: {
        ...(validated.name !== undefined && { name: validated.name }),
        ...(validated.code !== undefined && { code: validated.code.toUpperCase() }),
        ...(validated.description !== undefined && { description: validated.description }),
        ...(validated.isActive !== undefined && { isActive: validated.isActive }),
      },
    });
    return successResponse(location, "Location updated successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    if (error.name === "ZodError") return errorResponse("Validation error", 400, error.errors);
    return errorResponse(error.message || "Failed to update location", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const stockCount = await prisma.inventoryStock.count({ where: { locationId: id } });
    if (stockCount > 0) {
      return errorResponse("Cannot delete location with inventory stock", 400);
    }
    await prisma.inventoryLocation.delete({ where: { id } });
    return successResponse(null, "Location deleted successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    return errorResponse(error.message || "Failed to delete location", 500);
  }
}
