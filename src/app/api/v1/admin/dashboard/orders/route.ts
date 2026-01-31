import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get("period") || "month";

    const now = new Date();
    let startDate: Date;

    switch (period) {
      case "day":
        startDate = new Date(now.setHours(0, 0, 0, 0));
        break;
      case "week":
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case "month":
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case "year":
        startDate = new Date(now.setMonth(0, 1));
        break;
      default:
        startDate = new Date(now.setMonth(now.getMonth() - 1));
    }

    const ordersByStatus = await prisma.order.groupBy({
      by: ["status"],
      _count: true,
      where: {
        createdAt: { gte: startDate },
      },
    });

    const ordersByPaymentStatus = await prisma.order.groupBy({
      by: ["paymentStatus"],
      _count: true,
      where: {
        createdAt: { gte: startDate },
      },
    });

    return successResponse({
      period,
      byStatus: ordersByStatus,
      byPaymentStatus: ordersByPaymentStatus,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch order analytics", 500);
  }
}
