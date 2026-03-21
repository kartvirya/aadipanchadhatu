import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { updateReturnStatusSchema } from '@/lib/validations/returns.schema';
import { ZodError } from 'zod';

/**
 * @route POST /api/v1/admin/returns/[id]/approve
 * @desc Approve return request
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
      include: {
        items: {
          include: {
            orderItem: true,
          },
        },
      },
    });

    if (!returnRequest) {
      return NextResponse.json(errorResponse('Return request not found'), { status: 404 });
    }

    if (returnRequest.status !== 'pending') {
      return NextResponse.json(
        errorResponse('Only pending returns can be approved'),
        { status: 400 }
      );
    }

    // Calculate refund amount
    let refundAmount = body.refundAmount;
    if (!refundAmount) {
      refundAmount = returnRequest.items.reduce((sum, item) => {
        return sum + Number(item.orderItem.unitPrice) * item.quantity;
      }, 0);
    }

    // Update return status
    const updatedReturn = await prisma.orderReturn.update({
      where: { id: returnId },
      data: {
        status: 'approved',
        refundAmount,
        adminNotes: body.adminNotes,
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

    const { restoreStock, restoreVariantStock } = await import('@/lib/services/inventory.service');
    for (const ri of updatedReturn.items) {
      const snap = ri.orderItem.productSnapshot as { variantId?: string };
      try {
        if (snap?.variantId) {
          await restoreVariantStock(snap.variantId, ri.quantity, 'return', returnId);
        } else if (ri.orderItem.productId) {
          await restoreStock(ri.orderItem.productId, ri.quantity, 'return', returnId);
        }
      } catch (e) {
        console.error('Restock on return approve:', e);
      }
    }

    if (updatedReturn.user?.email) {
      const { sendTransactionalEmail } = await import('@/lib/email/mailer');
      await sendTransactionalEmail({
        to: updatedReturn.user.email,
        subject: `Return approved — order ${updatedReturn.order.orderNumber}`,
        text: `Hi ${updatedReturn.user.fullName || 'customer'},\n\nYour return for order ${updatedReturn.order.orderNumber} has been approved. Refund amount: ${refundAmount}. If you paid digitally, please allow time for the refund to appear on your statement.`,
      });
    }
    if (updatedReturn.userId) {
      const { notifyUser } = await import('@/lib/notifications/user-notification');
      await notifyUser(updatedReturn.userId, {
        type: 'order',
        title: 'Return approved',
        message: `Your return for order ${updatedReturn.order.orderNumber} was approved.`,
        link: '/my-account',
      });
    }

    return NextResponse.json(
      successResponse({
        message: 'Return request approved successfully',
        return: updatedReturn,
      })
    );
  } catch (error: any) {
    console.error('Approve return error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to approve return'), {
      status: 500,
    });
  }
}
