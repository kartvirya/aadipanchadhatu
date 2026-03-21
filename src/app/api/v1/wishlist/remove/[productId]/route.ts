import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route DELETE /api/v1/wishlist/remove/[productId]
 * @desc Remove product from wishlist
 * @access Private
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { productId } = await params;

    // Check if item exists in wishlist
    const wishlistItem = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: session.user.id,
          productId,
        },
      },
    });

    if (!wishlistItem) {
      return NextResponse.json(errorResponse('Product not in wishlist'), { status: 404 });
    }

    // Remove from wishlist
    await prisma.wishlistItem.delete({
      where: {
        id: wishlistItem.id,
      },
    });

    return NextResponse.json(
      successResponse({
        message: 'Product removed from wishlist',
      })
    );
  } catch (error: any) {
    console.error('Remove from wishlist error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to remove from wishlist'), {
      status: 500,
    });
  }
}
