import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';
import { verifyNewsletterSchema } from '@/lib/validations/newsletter.schema';
import { ZodError } from 'zod';

/**
 * @route POST /api/v1/newsletter/verify
 * @desc Verify newsletter subscription
 * @access Public
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = verifyNewsletterSchema.parse(body);

    const subscription = await prisma.newsletterSubscription.findFirst({
      where: {
        token: validatedData.token,
      },
    });

    if (!subscription) {
      return NextResponse.json(
        errorResponse('Invalid verification token'),
        { status: 404 }
      );
    }

    if (subscription.verifiedAt) {
      return NextResponse.json(
        errorResponse('This email is already verified'),
        { status: 400 }
      );
    }

    // Verify the subscription
    await prisma.newsletterSubscription.update({
      where: { id: subscription.id },
      data: {
        verifiedAt: new Date(),
        token: null, // Clear token after verification
      },
    });

    return NextResponse.json(
      successResponse({
        message: 'Email verified successfully! You are now subscribed to our newsletter.',
      })
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return NextResponse.json(errorResponse(error.errors[0].message), { status: 400 });
    }

    console.error('Newsletter verify error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to verify newsletter subscription'), {
      status: 500,
    });
  }
}
