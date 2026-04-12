import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { orderQuerySchema } from "@/lib/validations/order.schema";
import { getOrders } from "@/lib/services/order.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const query = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
      status: searchParams.get("status") || undefined,
      paymentStatus: searchParams.get("paymentStatus") || undefined,
    };

    const parsed = orderQuerySchema.safeParse(query);
    if (!parsed.success) {
      return errorResponse("Invalid query parameters", 400);
    }
    const validatedQuery = parsed.data;
    const result = await getOrders(
      {
        status: validatedQuery.status,
        paymentStatus: validatedQuery.paymentStatus,
      },
      validatedQuery.page,
      validatedQuery.limit
    );

    return successResponse(result);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch orders", 500);
  }
}
