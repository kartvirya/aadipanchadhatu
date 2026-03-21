import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route GET /api/v1/admin/analytics/revenue
 * @desc Get revenue analytics with time series data
 * @access Private (Admin)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || '30d'; // 7d, 30d, 90d, 1y
    const groupBy = searchParams.get('groupBy') || 'day'; // day, week, month

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    // Get all paid orders in the date range
    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        paymentStatus: 'paid',
      },
      select: {
        id: true,
        totalAmount: true,
        subtotal: true,
        shippingCost: true,
        discountAmount: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group data by time period
    const revenueByPeriod: any = {};
    
    orders.forEach((order) => {
      let key: string;
      const date = new Date(order.createdAt);
      
      if (groupBy === 'day') {
        key = date.toISOString().split('T')[0];
      } else if (groupBy === 'week') {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else {
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      }

      if (!revenueByPeriod[key]) {
        revenueByPeriod[key] = {
          date: key,
          revenue: 0,
          orders: 0,
          avgOrderValue: 0,
        };
      }

      revenueByPeriod[key].revenue += Number(order.totalAmount);
      revenueByPeriod[key].orders += 1;
    });

    // Calculate average order value
    Object.keys(revenueByPeriod).forEach((key) => {
      revenueByPeriod[key].avgOrderValue =
        revenueByPeriod[key].revenue / revenueByPeriod[key].orders;
    });

    const timeSeries = Object.values(revenueByPeriod);

    // Calculate totals
    const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount), 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Calculate growth (compare with previous period)
    const previousStartDate = new Date(startDate);
    const periodLength = endDate.getTime() - startDate.getTime();
    previousStartDate.setTime(startDate.getTime() - periodLength);

    const previousOrders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: previousStartDate,
          lt: startDate,
        },
        paymentStatus: 'paid',
      },
    });

    const previousRevenue = previousOrders.reduce(
      (sum, order) => sum + Number(order.totalAmount),
      0
    );
    const revenueGrowth =
      previousRevenue > 0 ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 : 0;

    return NextResponse.json(
      successResponse({
        summary: {
          totalRevenue,
          totalOrders,
          avgOrderValue,
          revenueGrowth: Number(revenueGrowth.toFixed(2)),
        },
        timeSeries,
        period: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          groupBy,
        },
      })
    );
  } catch (error: any) {
    console.error('Get revenue analytics error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get revenue analytics'), {
      status: 500,
    });
  }
}
