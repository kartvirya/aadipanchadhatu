import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route POST /api/v1/orders/[id]/cancel
 * @desc Cancel an order
 * @access Private
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const orderId = resolvedParams.id;

    // Get order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json(errorResponse('Order not found'), { status: 404 });
    }

    // Check if user owns this order
    if (order.userId !== session.user.id) {
      return NextResponse.json(errorResponse('Unauthorized to cancel this order'), { status: 403 });
    }

    // Check if order can be cancelled
    if (!['pending', 'processing'].includes(order.status)) {
      return NextResponse.json(
        errorResponse(`Cannot cancel order with status: ${order.status}`),
        { status: 400 }
      );
    }

    // Update order status
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'cancelled',
        cancelledAt: new Date(),
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Restore stock for cancelled items
    for (const item of order.items) {
      try {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      } catch (error) {
        console.error(`Failed to restore stock for product ${item.productId}:`, error);
      }
    }

    return NextResponse.json(
      successResponse({
        message: 'Order cancelled successfully',
        order: updatedOrder,
      })
    );
  } catch (error: any) {
    console.error('Cancel order error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to cancel order'), {
      status: 500,
    });
  }
}
