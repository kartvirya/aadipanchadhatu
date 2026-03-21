import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';
import { subscribeNewsletterSchema } from '@/lib/validations/newsletter.schema';
import { ZodError } from 'zod';
import crypto from 'crypto';

/**
 * @route POST /api/v1/newsletter/subscribe
 * @desc Subscribe to newsletter
 * @access Public
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = subscribeNewsletterSchema.parse(body);

    // Check if email already exists
    const existing = await prisma.newsletterSubscription.findUnique({
      where: { email: validatedData.email },
    });

    if (existing) {
      if (existing.isActive && existing.verifiedAt) {
        return NextResponse.json(
          errorResponse('This email is already subscribed to the newsletter'),
          { status: 400 }
        );
      }

      // Reactivate if previously unsubscribed
      const token = crypto.randomBytes(32).toString('hex');
      
      const subscription = await prisma.newsletterSubscription.update({
        where: { email: validatedData.email },
        data: {
          isActive: true,
          token,
          verifiedAt: null,
        },
      });

      const { sendTransactionalEmail, appBaseUrl } = await import('@/lib/email/mailer');
      const verificationLink = `${appBaseUrl()}/newsletter/verify?token=${token}`;
      await sendTransactionalEmail({
        to: subscription.email,
        subject: 'Confirm your newsletter subscription',
        text: `Please confirm: ${verificationLink}`,
      });

      return NextResponse.json(
        successResponse({
          message: 'Subscription reactivated. Please check your email to verify.',
          subscription: { email: subscription.email },
        })
      );
    }

    // Create new subscription
    const token = crypto.randomBytes(32).toString('hex');

    const subscription = await prisma.newsletterSubscription.create({
      data: {
        email: validatedData.email,
        token,
        isActive: true,
      },
    });

    const { sendTransactionalEmail, appBaseUrl } = await import('@/lib/email/mailer');
    const verificationLink = `${appBaseUrl()}/newsletter/verify?token=${token}`;
    await sendTransactionalEmail({
      to: subscription.email,
      subject: 'Confirm your newsletter subscription',
      text: `Please confirm: ${verificationLink}`,
    });

    return NextResponse.json(
      successResponse({
        message: 'Subscription successful! Please check your email to verify.',
        subscription: { email: subscription.email },
      }),
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return NextResponse.json(errorResponse(error.errors[0].message), { status: 400 });
    }

    console.error('Newsletter subscribe error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to subscribe to newsletter'), {
      status: 500,
    });
  }
}
