import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { getLowStockProducts } from "@/lib/services/inventory.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const products = await getLowStockProducts();

    return successResponse(products);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch low stock products", 500);
  }
}
