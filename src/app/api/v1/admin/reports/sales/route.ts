import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route GET /api/v1/admin/reports/sales
 * @desc Generate detailed sales report with export capability
 * @access Private (Admin)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const groupBy = searchParams.get('groupBy') || 'day'; // day, week, month
    const format = searchParams.get('format') || 'json'; // json, csv

    if (!startDate || !endDate) {
      return NextResponse.json(
        errorResponse('Start date and end date are required'),
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Get all orders in the date range
    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end,
        },
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                sku: true,
                category: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group orders by time period
    const salesByPeriod: any = {};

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

      if (!salesByPeriod[key]) {
        salesByPeriod[key] = {
          period: key,
          totalOrders: 0,
          totalRevenue: 0,
          totalItemsSold: 0,
          paidOrders: 0,
          pendingOrders: 0,
          cancelledOrders: 0,
          avgOrderValue: 0,
        };
      }

      salesByPeriod[key].totalOrders += 1;
      salesByPeriod[key].totalRevenue += Number(order.totalAmount);
      salesByPeriod[key].totalItemsSold += order.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      );

      if (order.paymentStatus === 'paid') {
        salesByPeriod[key].paidOrders += 1;
      } else if (order.paymentStatus === 'pending') {
        salesByPeriod[key].pendingOrders += 1;
      }

      if (order.status === 'cancelled') {
        salesByPeriod[key].cancelledOrders += 1;
      }
    });

    // Calculate averages
    Object.keys(salesByPeriod).forEach((key) => {
      const data = salesByPeriod[key];
      data.avgOrderValue = data.totalOrders > 0 ? data.totalRevenue / data.totalOrders : 0;
    });

    const reportData = Object.values(salesByPeriod);

    // Calculate summary statistics
    const summary = {
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, order) => sum + Number(order.totalAmount), 0),
      totalItemsSold: orders.reduce(
        (sum, order) => sum + order.items.reduce((s, item) => s + item.quantity, 0),
        0
      ),
      avgOrderValue:
        orders.length > 0
          ? orders.reduce((sum, order) => sum + Number(order.totalAmount), 0) / orders.length
          : 0,
      paidOrders: orders.filter((o) => o.paymentStatus === 'paid').length,
      pendingOrders: orders.filter((o) => o.paymentStatus === 'pending').length,
      cancelledOrders: orders.filter((o) => o.status === 'cancelled').length,
    };

    // Product breakdown
    const productSales: any = {};
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const productId = item.productId || "unknown";
        if (!productSales[productId]) {
          productSales[productId] = {
            product: item.product,
            quantitySold: 0,
            revenue: 0,
          };
        }
        productSales[productId].quantitySold += item.quantity;
        productSales[productId].revenue += Number(item.totalPrice);
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, 10);

    // Payment method breakdown
    const paymentMethods = orders.reduce((acc: any, order) => {
      const method = order.paymentMethod || 'unknown';
      if (!acc[method]) {
        acc[method] = { count: 0, revenue: 0 };
      }
      acc[method].count += 1;
      acc[method].revenue += Number(order.totalAmount);
      return acc;
    }, {});

    if (format === 'csv') {
      // Generate CSV format
      const csvRows = [
        ['Period', 'Total Orders', 'Total Revenue', 'Items Sold', 'Paid', 'Pending', 'Cancelled', 'Avg Order Value'].join(','),
        ...reportData.map((row: any) =>
          [
            row.period,
            row.totalOrders,
            row.totalRevenue.toFixed(2),
            row.totalItemsSold,
            row.paidOrders,
            row.pendingOrders,
            row.cancelledOrders,
            row.avgOrderValue.toFixed(2),
          ].join(',')
        ),
      ];

      return new NextResponse(csvRows.join('\n'), {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="sales-report-${startDate}-to-${endDate}.csv"`,
        },
      });
    }

    return NextResponse.json(
      successResponse({
        summary,
        salesByPeriod: reportData,
        topProducts,
        paymentMethodBreakdown: paymentMethods,
        reportMetadata: {
          startDate: start.toISOString(),
          endDate: end.toISOString(),
          groupBy,
          generatedAt: new Date().toISOString(),
        },
      })
    );
  } catch (error: any) {
    console.error('Generate sales report error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to generate sales report'), {
      status: 500,
    });
  }
}
