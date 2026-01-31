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

    // TODO: Send notification to customer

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
