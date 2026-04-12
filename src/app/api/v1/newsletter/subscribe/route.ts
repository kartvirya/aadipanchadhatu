import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { subscribeNewsletterSchema } from "@/lib/validations/newsletter.schema";
import { ZodError } from "zod";
import crypto from "crypto";

async function sendVerificationOrAutoVerify(subscriptionId: string, email: string, token: string) {
  const { sendTransactionalEmail, appBaseUrl } = await import("@/lib/email/mailer");
  const verificationLink = `${appBaseUrl()}/newsletter/verify?token=${token}`;
  try {
    const { sent } = await sendTransactionalEmail({
      to: email,
      subject: "Confirm your newsletter subscription",
      text: `Please confirm your subscription by opening this link:\n\n${verificationLink}\n\nIf you did not request this, you can ignore this email.`,
    });
    if (!sent) {
      await prisma.newsletterSubscription.update({
        where: { id: subscriptionId },
        data: { verifiedAt: new Date() },
      });
    }
  } catch (err) {
    console.error("[newsletter] verification email failed:", err);
    await prisma.newsletterSubscription.update({
      where: { id: subscriptionId },
      data: { verifiedAt: new Date() },
    });
  }
}

/**
 * @route POST /api/v1/newsletter/subscribe
 * @desc Subscribe to newsletter (row stored in `newsletter_subscriptions`)
 * @access Public
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = subscribeNewsletterSchema.parse(body);
    const emailNorm = validatedData.email.trim().toLowerCase();

    const existing = await prisma.newsletterSubscription.findUnique({
      where: { email: emailNorm },
    });

    if (existing) {
      if (existing.isActive && existing.verifiedAt) {
        return errorResponse("This email is already subscribed to the newsletter", 400);
      }

      const token = crypto.randomBytes(32).toString("hex");

      const subscription = await prisma.newsletterSubscription.update({
        where: { email: emailNorm },
        data: {
          isActive: true,
          token,
          verifiedAt: null,
        },
      });

      await sendVerificationOrAutoVerify(subscription.id, subscription.email, token);

      const updated = await prisma.newsletterSubscription.findUnique({
        where: { id: subscription.id },
      });
      const verified = Boolean(updated?.verifiedAt);

      return successResponse(
        {
          subscription: { email: subscription.email, verified },
        },
        verified
          ? "You are subscribed. We could not send a confirmation email from this server; your address is saved."
          : "Subscription updated. Please check your email to verify."
      );
    }

    const token = crypto.randomBytes(32).toString("hex");

    const subscription = await prisma.newsletterSubscription.create({
      data: {
        email: emailNorm,
        token,
        isActive: true,
      },
    });

    await sendVerificationOrAutoVerify(subscription.id, subscription.email, token);

    const updated = await prisma.newsletterSubscription.findUnique({
      where: { id: subscription.id },
    });
    const verified = Boolean(updated?.verifiedAt);

    return successResponse(
      {
        subscription: { email: subscription.email, verified },
      },
      verified
        ? "Subscribed. Confirmation email is not configured on this server; your email has been saved."
        : "Subscribed. Please check your email to confirm your address.",
      201
    );
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      const msg = error.issues[0]?.message ?? "Invalid input";
      return errorResponse(msg, 400);
    }

    console.error("Newsletter subscribe error:", error);
    const message = error instanceof Error ? error.message : "Failed to subscribe to newsletter";
    return errorResponse(message, 500);
  }
}
