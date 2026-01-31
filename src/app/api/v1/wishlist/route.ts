import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route GET /api/v1/wishlist
 * @desc Get user's wishlist items
 * @access Private
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const wishlistItems = await prisma.wishlistItem.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            price: true,
            salePrice: true,
            thumbnail: true,
            images: true,
            stock: true,
            averageRating: true,
            reviewCount: true,
            categories: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(
      successResponse({
        items: wishlistItems,
        total: wishlistItems.length,
      })
    );
  } catch (error: any) {
    console.error('Get wishlist error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to fetch wishlist'), {
      status: 500,
    });
  }
}
