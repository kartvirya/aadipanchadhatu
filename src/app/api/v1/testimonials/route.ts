import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

/**
 * @route GET /api/v1/testimonials
 * @desc Get active testimonials
 * @access Public
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');
    const rating = searchParams.get('rating');

    const skip = (page - 1) * limit;

    const where: any = {
      isActive: true,
    };

    if (rating) {
      where.rating = parseInt(rating);
    }

    const [testimonials, total] = await Promise.all([
      prisma.testimonial.findMany({
        where,
        orderBy: {
          displayOrder: 'asc',
        },
        take: limit,
        skip,
        select: {
          id: true,
          customerName: true,
          customerRole: true,
          customerImage: true,
          review: true,
          rating: true,
          displayOrder: true,
          createdAt: true,
        },
      }),
      prisma.testimonial.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      successResponse({
        testimonials,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      })
    );
  } catch (error: any) {
    console.error('Get testimonials error:', error);
    return NextResponse.json(
      errorResponse(error.message || 'Failed to fetch testimonials'),
      { status: 500 }
    );
  }
}