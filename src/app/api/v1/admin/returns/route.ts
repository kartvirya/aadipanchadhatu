import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route GET /api/v1/admin/returns
 * @desc Get all return requests (Admin)
 * @access Private (Admin)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (status) {
      where.status = status;
    }

    // Get total count
    const total = await prisma.orderReturn.count({ where });

    // Get returns
    const returns = await prisma.orderReturn.findMany({
      where,
      include: {
        items: {
          include: {
            orderItem: {
              include: {
                product: {
                  select: {
                    id: true,
                    title: true,
                    images: {
                      where: { isPrimary: true },
                      take: 1,
                      select: { imageUrl: true },
                    },
                  },
                },
              },
            },
          },
        },
        order: {
          select: {
            orderNumber: true,
            totalAmount: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        processedBy: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    // Calculate statistics
    const stats = await prisma.orderReturn.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
      _sum: {
        refundAmount: true,
      },
    });

    return NextResponse.json(
      successResponse({
        returns,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        statistics: stats,
      })
    );
  } catch (error: any) {
    console.error('Get returns error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get returns'), {
      status: 500,
    });
  }
}
