import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route GET /api/v1/admin/analytics/products
 * @desc Get product analytics (top selling, low stock, etc.)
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

    // Get top selling products
    const topSellingProducts = await prisma.orderItem.groupBy({
      by: ['productId'],
      where: {
        order: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
          status: {
            in: ['processing', 'shipped', 'delivered'],
          },
        },
      },
      _sum: {
        quantity: true,
        total: true,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: limit,
    });

    // Get product details for top sellers
    const topSellersWithDetails = await Promise.all(
      topSellingProducts.map(async (item) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          select: {
            id: true,
            title: true,
            sku: true,
            thumbnail: true,
            price: true,
            discountedPrice: true,
            stockQuantity: true,
          },
        });

        return {
          product,
          totalQuantitySold: item._sum.quantity || 0,
          totalRevenue: item._sum.total || 0,
          orderCount: item._count.id,
        };
      })
    );

    // Get low stock products
    const lowStockProducts = await prisma.product.findMany({
      where: {
        stockQuantity: {
          lte: prisma.product.fields.lowStockThreshold,
        },
        status: 'published',
      },
      select: {
        id: true,
        title: true,
        sku: true,
        thumbnail: true,
        stockQuantity: true,
        lowStockThreshold: true,
      },
      orderBy: {
        stockQuantity: 'asc',
      },
      take: limit,
    });

    // Get out of stock products
    const outOfStockProducts = await prisma.product.count({
      where: {
        stockQuantity: 0,
        status: 'published',
      },
    });

    // Get products by category performance
    const categoryPerformance = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: {
          in: ['processing', 'shipped', 'delivered'],
        },
      },
      select: {
        items: {
          select: {
            quantity: true,
            total: true,
            product: {
              select: {
                categoryId: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Aggregate category data
    const categoryStats: any = {};
    categoryPerformance.forEach((order) => {
      order.items.forEach((item) => {
        const categoryId = item.product.categoryId;
        if (!categoryId) return;

        if (!categoryStats[categoryId]) {
          categoryStats[categoryId] = {
            category: item.product.category,
            totalQuantity: 0,
            totalRevenue: 0,
          };
        }

        categoryStats[categoryId].totalQuantity += item.quantity;
        categoryStats[categoryId].totalRevenue += Number(item.total);
      });
    });

    const topCategories = Object.values(categoryStats)
      .sort((a: any, b: any) => b.totalRevenue - a.totalRevenue)
      .slice(0, limit);

    // Get product statistics
    const totalProducts = await prisma.product.count({ where: { status: 'published' } });
    const avgProductPrice = await prisma.product.aggregate({
      where: { status: 'published' },
      _avg: {
        price: true,
      },
    });

    return NextResponse.json(
      successResponse({
        topSellingProducts: topSellersWithDetails,
        lowStockProducts,
        outOfStockCount: outOfStockProducts,
        topCategories,
        statistics: {
          totalProducts,
          avgProductPrice: Number(avgProductPrice._avg.price || 0),
          lowStockCount: lowStockProducts.length,
        },
        period: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      })
    );
  } catch (error: any) {
    console.error('Get product analytics error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get product analytics'), {
      status: 500,
    });
  }
}
