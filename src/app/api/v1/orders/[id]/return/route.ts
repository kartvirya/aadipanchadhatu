import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { createReturnSchema } from '@/lib/validations/returns.schema';
import { ZodError } from 'zod';

/**
 * @route POST /api/v1/orders/[id]/return
 * @desc Request order return/refund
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
    const body = await req.json();
    const validated = createReturnSchema.parse({ ...body, orderId });

    // Get order with items
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json(errorResponse('Order not found'), { status: 404 });
    }

    if (order.userId !== session.user.id) {
      return NextResponse.json(errorResponse('Unauthorized to return this order'), { status: 403 });
    }

    // Check if order is eligible for return (delivered within return window)
    if (order.status !== 'delivered') {
      return NextResponse.json(
        errorResponse('Only delivered orders can be returned'),
        { status: 400 }
      );
    }

    // Check if return already exists
    const existingReturn = await prisma.orderReturn.findFirst({
      where: {
        orderId,
        status: {
          in: ['pending', 'approved', 'processing'],
        },
      },
    });

    if (existingReturn) {
      return NextResponse.json(
        errorResponse('A return request already exists for this order'),
        { status: 400 }
      );
    }

    // Validate return items
    for (const item of validated.items) {
      const orderItem = order.items.find((oi) => oi.id === item.orderItemId);
      if (!orderItem) {
        return NextResponse.json(
          errorResponse(`Invalid order item: ${item.orderItemId}`),
          { status: 400 }
        );
      }
      if (item.quantity > orderItem.quantity) {
        return NextResponse.json(
          errorResponse(`Return quantity exceeds ordered quantity for item ${item.orderItemId}`),
          { status: 400 }
        );
      }
    }

    // Create return request
    const returnRequest = await prisma.orderReturn.create({
      data: {
        orderId,
        userId: session.user.id,
        refundMethod: validated.refundMethod,
        items: {
          create: validated.items.map((item) => ({
            orderItemId: item.orderItemId,
            quantity: item.quantity,
            reason: item.reason,
            reasonDetails: item.reasonDetails,
            images: item.images || [],
          })),
        },
      },
      include: {
        items: {
          include: {
            orderItem: {
              include: {
                product: {
                  select: {
                    id: true,
                    title: true,
                    images: {
                      where: { isPrimary: true },
                      take: 1,
                      select: { imageUrl: true },
                    },
                  },
                },
              },
            },
          },
        },
        order: {
          select: {
            orderNumber: true,
            totalAmount: true,
          },
        },
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, fullName: true },
    });
    if (user?.email) {
      const { sendTransactionalEmail } = await import('@/lib/email/mailer');
      await sendTransactionalEmail({
        to: user.email,
        subject: `Return request received — order ${returnRequest.order.orderNumber}`,
        text: `Hi ${user.fullName || 'customer'},\n\nWe received your return request for order ${returnRequest.order.orderNumber}. Our team will review it shortly.`,
      });
    }
    const { notifyUser } = await import('@/lib/notifications/user-notification');
    await notifyUser(session.user.id, {
      type: 'order',
      title: 'Return request submitted',
      message: `Return for order ${returnRequest.order.orderNumber} is pending review.`,
      link: '/my-account',
    });

    return NextResponse.json(
      successResponse({
        message: 'Return request submitted successfully',
        return: returnRequest,
      }),
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return errorResponse('Validation failed', 400, error.errors);
    }

    console.error('Create return request error:', error);
    return errorResponse(error.message || 'Failed to create return request', 500);
  }
}

/**
 * @route GET /api/v1/orders/[id]/return
 * @desc Get return details for an order
 * @access Private
 */
export async function GET(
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

    const returnRequest = await prisma.orderReturn.findFirst({
      where: {
        orderId,
        userId: session.user.id,
      },
      include: {
        items: {
          include: {
            orderItem: {
              include: {
                product: {
                  select: {
                    id: true,
                    title: true,
                    images: {
                      where: { isPrimary: true },
                      take: 1,
                      select: { imageUrl: true },
                    },
                  },
                },
              },
            },
          },
        },
        order: {
          select: {
            orderNumber: true,
            totalAmount: true,
          },
        },
        processedBy: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!returnRequest) {
      return NextResponse.json(errorResponse('No return request found for this order'), {
        status: 404,
      });
    }

    return NextResponse.json(successResponse(returnRequest));
  } catch (error: any) {
    console.error('Get return details error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get return details'), {
      status: 500,
    });
  }
}
