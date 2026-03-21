import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route GET /api/v1/admin/analytics/customers
 * @desc Get customer analytics and insights
 * @access Private (Admin)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const period = searchParams.get('period') || '30d';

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

    // Get top customers by revenue
    const topCustomersByRevenue = await prisma.order.groupBy({
      by: ['userId'],
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        paymentStatus: 'paid',
      },
      _sum: {
        totalAmount: true,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _sum: {
          totalAmount: 'desc',
        },
      },
      take: limit,
    });

    // Get customer details
    const topCustomersWithDetails = await Promise.all(
      topCustomersByRevenue.map(async (item) => {
        const user = await prisma.user.findUnique({
          where: { id: item.userId },
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            createdAt: true,
          },
        });

        return {
          user,
          totalSpent: item._sum.totalAmount || 0,
          orderCount: item._count.id,
          avgOrderValue: item._count.id > 0 ? Number(item._sum.totalAmount || 0) / item._count.id : 0,
        };
      })
    );

    // Get new customers in period
    const newCustomers = await prisma.user.count({
      where: {
        role: 'customer',
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // Get customer acquisition by day
    const customerAcquisition = await prisma.user.findMany({
      where: {
        role: 'customer',
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group by date
    const acquisitionByDate: any = {};
    customerAcquisition.forEach((customer) => {
      const date = customer.createdAt.toISOString().split('T')[0];
      acquisitionByDate[date] = (acquisitionByDate[date] || 0) + 1;
    });

    const acquisitionTimeSeries = Object.entries(acquisitionByDate).map(([date, count]) => ({
      date,
      count,
    }));

    // Get customer lifetime value distribution
    const allCustomerOrders = await prisma.order.groupBy({
      by: ['userId'],
      where: {
        paymentStatus: 'paid',
      },
      _sum: {
        totalAmount: true,
      },
      _count: {
        id: true,
      },
    });

    const lifetimeValues = allCustomerOrders.map((item) => Number(item._sum.totalAmount || 0));
    const avgLifetimeValue =
      lifetimeValues.length > 0
        ? lifetimeValues.reduce((sum, val) => sum + val, 0) / lifetimeValues.length
        : 0;

    // Calculate repeat customer rate
    const customersWithMultipleOrders = allCustomerOrders.filter(
      (item) => item._count.id > 1
    ).length;
    const totalCustomers = allCustomerOrders.length;
    const repeatCustomerRate =
      totalCustomers > 0 ? (customersWithMultipleOrders / totalCustomers) * 100 : 0;

    // Get customer demographics (if available)
    const totalRegisteredCustomers = await prisma.user.count({
      where: { role: 'customer' },
    });

    const activeCustomers = await prisma.user.count({
      where: {
        role: 'customer',
        orders: {
          some: {
            createdAt: {
              gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Last 90 days
            },
          },
        },
      },
    });

    return NextResponse.json(
      successResponse({
        topCustomers: topCustomersWithDetails,
        newCustomers,
        acquisitionTimeSeries,
        statistics: {
          totalCustomers: totalRegisteredCustomers,
          activeCustomers,
          avgLifetimeValue: Number(avgLifetimeValue.toFixed(2)),
          repeatCustomerRate: Number(repeatCustomerRate.toFixed(2)),
        },
        period: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      })
    );
  } catch (error: any) {
    console.error('Get customer analytics error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get customer analytics'), {
      status: 500,
    });
  }
}
