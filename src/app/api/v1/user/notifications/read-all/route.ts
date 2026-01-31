import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route PATCH /api/v1/user/notifications/read-all
 * @desc Mark all notifications as read
 * @access Private
 */
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const result = await prisma.notification.updateMany({
      where: {
        userId: session.user.id,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return NextResponse.json(
      successResponse({
        message: 'All notifications marked as read',
        count: result.count,
      })
    );
  } catch (error: any) {
    console.error('Mark all notifications read error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to mark all notifications as read'), {
      status: 500,
    });
  }
}
