import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { resendVerificationSchema } from "@/lib/validations/auth.schema";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { normalizeEmail } from "@/lib/auth/email";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email: rawEmail } = resendVerificationSchema.parse(body);
    const email = normalizeEmail(rawEmail);

    const user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
      select: {
        id: true,
        email: true,
        fullName: true,
        emailVerified: true,
      },
    });

    const genericOk =
      "If an account exists for this email and it is not yet verified, we sent a verification link.";

    if (!user || user.emailVerified) {
      return successResponse({ sent: false }, genericOk);
    }

    const emailVerificationToken = crypto.randomBytes(32).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerificationToken },
    });

    const { sendTransactionalEmail, appBaseUrl, verificationEmailContent } =
      await import("@/lib/email/mailer");
    const base = appBaseUrl();
    const verifyUrl = base
      ? `${base}/verify-email?token=${emailVerificationToken}`
      : "";

    if (!verifyUrl) {
      console.error(
        "[resend-verification] No public app URL; set NEXTAUTH_URL on Railway."
      );
      return successResponse({ sent: false }, genericOk);
    }

    const { subject, text, html } = verificationEmailContent({
      fullName: user.fullName,
      verifyUrl,
    });

    try {
      const { sent } = await sendTransactionalEmail({
        to: user.email,
        subject,
        text,
        html,
      });
      if (!sent) {
        console.warn("[resend-verification] SMTP not configured");
      }
    } catch (e) {
      console.error("[resend-verification] send failed:", e);
    }

    return successResponse({ sent: true }, genericOk);
  } catch (error: unknown) {
    console.error("Resend verification error:", error);
    const err = error as { name?: string; issues?: { message: string }[] };
    if (err.name === "ZodError") {
      const first = err.issues?.[0]?.message;
      return errorResponse(first || "Invalid input", 400);
    }
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
