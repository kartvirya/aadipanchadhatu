import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { registerSchema } from "@/lib/validations/auth.schema";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { normalizeEmail } from "@/lib/auth/email";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = registerSchema.parse(body);
    const email = normalizeEmail(validatedData.email);

    const existingUser = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
    });

    if (existingUser) {
      return errorResponse("User with this email already exists", 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Generate email verification token
    const emailVerificationToken = crypto.randomBytes(32).toString("hex");

    // Create user
    const user = await prisma.user.create({
      data: {
        fullName: validatedData.fullName,
        email,
        passwordHash: hashedPassword,
        phone: validatedData.phone,
        emailVerified: false,
        emailVerificationToken,
        role: "customer",
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        emailVerified: true,
        role: true,
        createdAt: true,
      },
    });

    const { appBaseUrl, verificationEmailContent, isEmailConfigured } =
      await import("@/lib/email/mailer");
    const base = appBaseUrl();
    const verifyUrl = base
      ? `${base}/verify-email?token=${emailVerificationToken}`
      : "";

    const smtpReady = isEmailConfigured();

    // Do not await SMTP: it often adds several seconds or hangs on timeouts in production.
    void (async () => {
      const { sendTransactionalEmail } = await import("@/lib/email/mailer");
      if (!verifyUrl) {
        console.error(
          "[register] Skipping verification email: no public app URL (set NEXTAUTH_URL or NEXT_PUBLIC_APP_URL)."
        );
        return;
      }
      const { subject, text, html } = verificationEmailContent({
        fullName: user.fullName,
        verifyUrl,
      });
      try {
        const result = await sendTransactionalEmail({
          to: user.email,
          subject,
          text,
          html,
        });
        if (!result.sent) {
          console.warn(
            "[register] Verification email skipped; set SMTP_HOST and EMAIL_FROM."
          );
        }
      } catch (mailErr) {
        console.error("[register] Verification email failed:", mailErr);
      }
    })();

    const payload: {
      user: typeof user;
      emailSent: boolean;
      verificationUrl?: string;
    } = { user, emailSent: smtpReady };

    if (process.env.NODE_ENV === "development" && verifyUrl) {
      payload.verificationUrl = verifyUrl;
    }

    const regMessage =
      smtpReady && verifyUrl
        ? "Registration successful! Please check your email to verify your account."
        : !verifyUrl
          ? "Account created. Set NEXTAUTH_URL / NEXT_PUBLIC_APP_URL on Railway so verification links work, and configure SMTP to send email."
          : "Account created. Configure SMTP (SMTP_HOST, EMAIL_FROM) to receive the verification email, or use Resend verification in development.";

    return successResponse(payload, regMessage, 201);
  } catch (error: any) {
    console.error("Registration error:", error);

    if (error.name === "ZodError") {
      const first = error.issues?.[0]?.message || error.errors?.[0]?.message;
      return errorResponse(first || "Invalid input", 400);
    }

    return errorResponse(
      error.message || "Registration failed. Please try again.",
      500
    );
  }
}
