import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route POST /api/v1/admin/returns/[id]/reject
 * @desc Reject return request
 * @access Private (Admin)
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const returnId = resolvedParams.id;
    const body = await req.json();

    const returnRequest = await prisma.orderReturn.findUnique({
      where: { id: returnId },
    });

    if (!returnRequest) {
      return NextResponse.json(errorResponse('Return request not found'), { status: 404 });
    }

    if (returnRequest.status !== 'pending') {
      return NextResponse.json(
        errorResponse('Only pending returns can be rejected'),
        { status: 400 }
      );
    }

    // Update return status
    const updatedReturn = await prisma.orderReturn.update({
      where: { id: returnId },
      data: {
        status: 'rejected',
        adminNotes: body.adminNotes || 'Return request rejected',
        processedById: session.user.id,
        processedAt: new Date(),
      },
      include: {
        items: {
          include: {
            orderItem: {
              include: {
                product: true,
              },
            },
          },
        },
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
        order: true,
      },
    });

    if (updatedReturn.user?.email) {
      const { sendTransactionalEmail } = await import('@/lib/email/mailer');
      await sendTransactionalEmail({
        to: updatedReturn.user.email,
        subject: `Return update — order ${updatedReturn.order.orderNumber}`,
        text: `Hi ${updatedReturn.user.fullName || 'customer'},\n\nYour return request for order ${updatedReturn.order.orderNumber} was not approved. Notes: ${updatedReturn.adminNotes || '—'}`,
      });
    }
    if (updatedReturn.userId) {
      const { notifyUser } = await import('@/lib/notifications/user-notification');
      await notifyUser(updatedReturn.userId, {
        type: 'order',
        title: 'Return not approved',
        message: `Your return for order ${updatedReturn.order.orderNumber} was rejected.`,
        link: '/my-account',
      });
    }

    return NextResponse.json(
      successResponse({
        message: 'Return request rejected successfully',
        return: updatedReturn,
      })
    );
  } catch (error: any) {
    console.error('Reject return error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to reject return'), {
      status: 500,
    });
  }
}
