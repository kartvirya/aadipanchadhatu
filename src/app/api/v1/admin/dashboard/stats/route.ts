import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const weekStart = new Date(now.setDate(now.getDate() - 7));
    const monthStart = new Date(now.setMonth(now.getMonth() - 1));
    const yearStart = new Date(now.setMonth(0, 1));

    const [
      totalOrders,
      totalRevenue,
      totalProducts,
      totalUsers,
      todayOrders,
      todayRevenue,
      weekOrders,
      weekRevenue,
      monthOrders,
      monthRevenue,
      yearOrders,
      yearRevenue,
      pendingOrders,
      lowStockProducts,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { paymentStatus: "paid" },
      }),
      prisma.product.count({ where: { status: "published" } }),
      prisma.user.count({ where: { role: "customer" } }),
      prisma.order.count({
        where: { createdAt: { gte: todayStart } },
      }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          createdAt: { gte: todayStart },
          paymentStatus: "paid",
        },
      }),
      prisma.order.count({
        where: { createdAt: { gte: weekStart } },
      }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          createdAt: { gte: weekStart },
          paymentStatus: "paid",
        },
      }),
      prisma.order.count({
        where: { createdAt: { gte: monthStart } },
      }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          createdAt: { gte: monthStart },
          paymentStatus: "paid",
        },
      }),
      prisma.order.count({
        where: { createdAt: { gte: yearStart } },
      }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          createdAt: { gte: yearStart },
          paymentStatus: "paid",
        },
      }),
      prisma.order.count({ where: { status: "pending" } }),
      prisma.product.count({
        where: {
          stockQuantity: {
            lte: prisma.product.fields.lowStockThreshold,
          },
          status: "published",
        },
      }),
    ]);

    return successResponse({
      overview: {
        totalOrders,
        totalRevenue: Number(totalRevenue._sum.totalAmount || 0),
        totalProducts,
        totalUsers,
        pendingOrders,
        lowStockProducts,
      },
      today: {
        orders: todayOrders,
        revenue: Number(todayRevenue._sum.totalAmount || 0),
      },
      week: {
        orders: weekOrders,
        revenue: Number(weekRevenue._sum.totalAmount || 0),
      },
      month: {
        orders: monthOrders,
        revenue: Number(monthRevenue._sum.totalAmount || 0),
      },
      year: {
        orders: yearOrders,
        revenue: Number(yearRevenue._sum.totalAmount || 0),
      },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to fetch dashboard stats", 500);
  }
}
