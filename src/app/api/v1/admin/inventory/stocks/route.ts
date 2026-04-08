import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const upsertStockSchema = z.object({
  productId: z.string().uuid(),
  locationId: z.string().uuid(),
  onHandQuantity: z.number().int().min(0),
  reservedQuantity: z.number().int().min(0).optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const productId = request.nextUrl.searchParams.get("productId") || undefined;
    const locationId = request.nextUrl.searchParams.get("locationId") || undefined;

    const stocks = await prisma.inventoryStock.findMany({
      where: {
        ...(productId && { productId }),
        ...(locationId && { locationId }),
      },
      include: {
        product: { select: { id: true, title: true, sku: true } },
        location: { select: { id: true, name: true, code: true } },
      },
      orderBy: [{ product: { title: "asc" } }, { location: { name: "asc" } }],
    });
    return successResponse(stocks);
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    return errorResponse(error.message || "Failed to fetch stocks", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const validated = upsertStockSchema.parse(body);
    const reserved = validated.reservedQuantity ?? 0;
    if (reserved > validated.onHandQuantity) {
      return errorResponse("Reserved quantity cannot exceed on-hand quantity", 400);
    }

    const stock = await prisma.inventoryStock.upsert({
      where: {
        productId_locationId: {
          productId: validated.productId,
          locationId: validated.locationId,
        },
      },
      update: {
        onHandQuantity: validated.onHandQuantity,
        reservedQuantity: reserved,
        availableQuantity: validated.onHandQuantity - reserved,
      },
      create: {
        productId: validated.productId,
        locationId: validated.locationId,
        onHandQuantity: validated.onHandQuantity,
        reservedQuantity: reserved,
        availableQuantity: validated.onHandQuantity - reserved,
      },
    });

    return successResponse(stock, "Stock updated successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    if (error.name === "ZodError") return errorResponse("Validation error", 400, error.errors);
    return errorResponse(error.message || "Failed to update stock", 500);
  }
}
