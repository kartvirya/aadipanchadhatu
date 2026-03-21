import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route GET /api/v1/wishlist/check/[productId]
 * @desc Check if product is in wishlist
 * @access Private
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { productId } = await params;

    const wishlistItem = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: session.user.id,
          productId,
        },
      },
    });

    return NextResponse.json(
      successResponse({
        inWishlist: !!wishlistItem,
        wishlistItemId: wishlistItem?.id || null,
      })
    );
  } catch (error: any) {
    console.error('Check wishlist error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to check wishlist'), {
      status: 500,
    });
  }
}
