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

    // TODO: Initiate refund process
    // TODO: Send notification to customer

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
