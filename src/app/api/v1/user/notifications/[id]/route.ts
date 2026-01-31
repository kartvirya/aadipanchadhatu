import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route DELETE /api/v1/user/notifications/[id]
 * @desc Delete notification
 * @access Private
 */
export async function DELETE(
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

    await prisma.notification.delete({
      where: { id: notificationId },
    });

    return NextResponse.json(
      successResponse({
        message: 'Notification deleted successfully',
      })
    );
  } catch (error: any) {
    console.error('Delete notification error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to delete notification'), {
      status: 500,
    });
  }
}
