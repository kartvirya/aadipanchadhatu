import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

/**
 * @route GET /api/v1/orders/[id]/track
 * @desc Track order status (Public with order ID)
 * @access Public
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const orderId = resolvedParams.id;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        trackingNumber: true,
        createdAt: true,
        shippedAt: true,
        deliveredAt: true,
        cancelledAt: true,
        shippingAddress: true,
        total: true,
        items: {
          select: {
            quantity: true,
            product: {
              select: {
                id: true,
                title: true,
                thumbnail: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(errorResponse('Order not found'), { status: 404 });
    }

    // Build tracking timeline
    const timeline = [
      {
        status: 'pending',
        label: 'Order Placed',
        timestamp: order.createdAt,
        completed: true,
      },
      {
        status: 'processing',
        label: 'Processing',
        timestamp: null,
        completed: ['processing', 'shipped', 'delivered'].includes(order.status),
      },
      {
        status: 'shipped',
        label: 'Shipped',
        timestamp: order.shippedAt,
        completed: ['shipped', 'delivered'].includes(order.status),
      },
      {
        status: 'delivered',
        label: 'Delivered',
        timestamp: order.deliveredAt,
        completed: order.status === 'delivered',
      },
    ];

    // Add cancelled status if applicable
    if (order.status === 'cancelled') {
      timeline.push({
        status: 'cancelled',
        label: 'Cancelled',
        timestamp: order.cancelledAt,
        completed: true,
      });
    }

    return NextResponse.json(
      successResponse({
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          trackingNumber: order.trackingNumber,
          total: order.total,
          itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
          items: order.items,
        },
        timeline,
        shippingAddress: order.shippingAddress,
      })
    );
  } catch (error: any) {
    console.error('Track order error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to track order'), {
      status: 500,
    });
  }
}
