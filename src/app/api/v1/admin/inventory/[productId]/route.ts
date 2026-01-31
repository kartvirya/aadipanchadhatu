import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { getInventoryTransactions } from "@/lib/services/inventory.service";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const transactionsQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 20)),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    // Get product inventory details
    const product = await prisma.product.findUnique({
      where: { id: resolvedParams.productId },
      select: {
        id: true,
        sku: true,
        title: true,
        stockQuantity: true,
        lowStockThreshold: true,
        status: true,
      },
    });

    if (!product) {
      return notFoundResponse("Product not found");
    }

    // Get transactions
    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
    };

    const validatedQuery = transactionsQuerySchema.parse(query);
    const transactions = await getInventoryTransactions(
      resolvedParams.productId,
      validatedQuery.page,
      validatedQuery.limit
    );

    return successResponse({
      product,
      transactions,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch inventory details", 500);
  }
}
