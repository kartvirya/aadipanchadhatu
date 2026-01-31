import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route GET /api/v1/wishlist/count
 * @desc Get wishlist item count
 * @access Private
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const count = await prisma.wishlistItem.count({
      where: {
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      successResponse({
        count,
      })
    );
  } catch (error: any) {
    console.error('Get wishlist count error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get wishlist count'), {
      status: 500,
    });
  }
}
