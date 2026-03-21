import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

/**
 * @route GET /api/v1/cms/banners
 * @desc Get active banners
 * @access Public
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'hero';
    const limit = parseInt(searchParams.get('limit') || '5');

    const now = new Date();

    const banners = await prisma.banner.findMany({
      where: {
        type,
        isActive: true,
        OR: [
          {
            startDate: null,
            endDate: null,
          },
          {
            startDate: {
              lte: now,
            },
            endDate: {
              gte: now,
            },
          },
          {
            startDate: {
              lte: now,
            },
            endDate: null,
          },
          {
            startDate: null,
            endDate: {
              gte: now,
            },
          },
        ],
      },
      orderBy: {
        displayOrder: 'asc',
      },
      take: limit,
    });

    return successResponse({
      banners,
      total: banners.length,
    });
  } catch (error: any) {
    console.error('Get banners error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get banners'), {
      status: 500,
    });
  }
}