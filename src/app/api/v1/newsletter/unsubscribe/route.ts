import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';
import { unsubscribeNewsletterSchema } from '@/lib/validations/newsletter.schema';
import { ZodError } from 'zod';

/**
 * @route POST /api/v1/newsletter/unsubscribe
 * @desc Unsubscribe from newsletter
 * @access Public
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = unsubscribeNewsletterSchema.parse(body);

    const subscription = await prisma.newsletterSubscription.findUnique({
      where: { email: validatedData.email },
    });

    if (!subscription) {
      return NextResponse.json(
        errorResponse('This email is not subscribed to the newsletter'),
        { status: 404 }
      );
    }

    if (!subscription.isActive) {
      return NextResponse.json(
        errorResponse('This email is already unsubscribed'),
        { status: 400 }
      );
    }

    await prisma.newsletterSubscription.update({
      where: { email: validatedData.email },
      data: {
        isActive: false,
      },
    });

    return NextResponse.json(
      successResponse({
        message: 'Successfully unsubscribed from newsletter',
      })
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return NextResponse.json(errorResponse(error.errors[0].message), { status: 400 });
    }

    console.error('Newsletter unsubscribe error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to unsubscribe from newsletter'), {
      status: 500,
    });
  }
}
