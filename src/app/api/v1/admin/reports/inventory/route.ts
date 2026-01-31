import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route GET /api/v1/admin/reports/inventory
 * @desc Generate detailed inventory report
 * @access Private (Admin)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const format = searchParams.get('format') || 'json'; // json, csv
    const includeTransactions = searchParams.get('includeTransactions') === 'true';

    // Get all products with inventory info
    const products = await prisma.product.findMany({
      select: {
        id: true,
        sku: true,
        title: true,
        stockQuantity: true,
        lowStockThreshold: true,
        price: true,
        discountedPrice: true,
        status: true,
        category: {
          select: {
            name: true,
          },
        },
        inventoryTransactions: includeTransactions
          ? {
              orderBy: {
                createdAt: 'desc',
              },
              take: 10,
            }
          : false,
      },
      orderBy: {
        title: 'asc',
      },
    });

    // Categorize products
    const inStock = products.filter((p) => p.stockQuantity > p.lowStockThreshold);
    const lowStock = products.filter(
      (p) => p.stockQuantity > 0 && p.stockQuantity <= p.lowStockThreshold
    );
    const outOfStock = products.filter((p) => p.stockQuantity === 0);

    // Calculate inventory value
    const totalInventoryValue = products.reduce((sum, product) => {
      const price = product.discountedPrice || product.price;
      return sum + Number(price) * product.stockQuantity;
    }, 0);

    const totalItems = products.reduce((sum, product) => sum + product.stockQuantity, 0);

    // Get recent inventory transactions
    const recentTransactions = await prisma.inventoryTransaction.findMany({
      take: 50,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        product: {
          select: {
            id: true,
            sku: true,
            title: true,
          },
        },
        createdBy: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });

    // Transactions summary
    const transactionSummary = {
      sales: recentTransactions.filter((t) => t.transactionType === 'sale').length,
      purchases: recentTransactions.filter((t) => t.transactionType === 'purchase').length,
      adjustments: recentTransactions.filter((t) => t.transactionType === 'adjustment').length,
      returns: recentTransactions.filter((t) => t.transactionType === 'return').length,
    };

    if (format === 'csv') {
      // Generate CSV format
      const csvRows = [
        ['SKU', 'Product', 'Category', 'Stock', 'Threshold', 'Status', 'Price', 'Value'].join(','),
        ...products.map((product) =>
          [
            product.sku,
            `"${product.title}"`,
            product.category?.name || 'Uncategorized',
            product.stockQuantity,
            product.lowStockThreshold,
            product.stockQuantity === 0
              ? 'Out of Stock'
              : product.stockQuantity <= product.lowStockThreshold
              ? 'Low Stock'
              : 'In Stock',
            (product.discountedPrice || product.price).toString(),
            (Number(product.discountedPrice || product.price) * product.stockQuantity).toFixed(2),
          ].join(',')
        ),
      ];

      return new NextResponse(csvRows.join('\n'), {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="inventory-report-${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    }

    return NextResponse.json(
      successResponse({
        summary: {
          totalProducts: products.length,
          totalItems,
          totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
          inStockCount: inStock.length,
          lowStockCount: lowStock.length,
          outOfStockCount: outOfStock.length,
        },
        products: {
          all: products,
          inStock,
          lowStock,
          outOfStock,
        },
        recentTransactions,
        transactionSummary,
        reportMetadata: {
          generatedAt: new Date().toISOString(),
          includeTransactions,
        },
      })
    );
  } catch (error: any) {
    console.error('Generate inventory report error:', error);
    return NextResponse.json(
      errorResponse(error.message || 'Failed to generate inventory report'),
      {
        status: 500,
      }
    );
  }
}
