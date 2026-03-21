import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

/**
 * @route GET /api/v1/cms/promotions
 * @desc Get active promotions
 * @access Public
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const position = searchParams.get('position') || 'banner';
    const limit = parseInt(searchParams.get('limit') || '10');

    const now = new Date();

    const promotions = await prisma.promotion.findMany({
      where: {
        position,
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
      select: {
        id: true,
        title: true,
        description: true,
        discountType: true,
        discountValue: true,
        imageUrl: true,
        linkUrl: true,
        buttonText: true,
        backgroundColor: true,
        textColor: true,
        position: true,
        displayOrder: true,
      },
    });

    return NextResponse.json(
      successResponse({
        promotions,
        total: promotions.length,
      })
    );
  } catch (error: any) {
    console.error('Get promotions error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get promotions'), {
      status: 500,
    });
  }
}