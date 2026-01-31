import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route DELETE /api/v1/wishlist/clear
 * @desc Clear all items from wishlist
 * @access Private
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    // Delete all wishlist items for user
    const result = await prisma.wishlistItem.deleteMany({
      where: {
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      successResponse({
        message: 'Wishlist cleared successfully',
        deletedCount: result.count,
      })
    );
  } catch (error: any) {
    console.error('Clear wishlist error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to clear wishlist'), {
      status: 500,
    });
  }
}
