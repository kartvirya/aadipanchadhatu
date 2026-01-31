import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { getInventory, getLowStockProducts } from "@/lib/services/inventory.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const inventoryQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 20)),
  productId: z.string().uuid().optional(),
  lowStock: z.string().optional().transform((val) => val === "true"),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
      productId: searchParams.get("productId") || undefined,
      lowStock: searchParams.get("lowStock") || undefined,
    };

    const validatedQuery = inventoryQuerySchema.parse(query);
    const result = await getInventory(
      {
        productId: validatedQuery.productId,
        lowStock: validatedQuery.lowStock,
      },
      validatedQuery.page,
      validatedQuery.limit
    );

    return successResponse(result);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch inventory", 500);
  }
}
