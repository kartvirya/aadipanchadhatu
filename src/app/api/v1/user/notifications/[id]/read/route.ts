import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route PATCH /api/v1/user/notifications/[id]/read
 * @desc Mark notification as read
 * @access Private
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const notificationId = resolvedParams.id;

    const notification = await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId: session.user.id,
      },
    });

    if (!notification) {
      return NextResponse.json(errorResponse('Notification not found'), { status: 404 });
    }

    const updatedNotification = await prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return NextResponse.json(
      successResponse({
        message: 'Notification marked as read',
        notification: updatedNotification,
      })
    );
  } catch (error: any) {
    console.error('Mark notification read error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to mark notification as read'), {
      status: 500,
    });
  }
}
