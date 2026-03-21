import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { forgotPasswordSchema } from "@/lib/validations/auth.schema";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = forgotPasswordSchema.parse(body);

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return successResponse({
        message: "If an account with that email exists, a password reset link has been sent.",
      });
    }

    // Generate password reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    // Save token to database
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpiry: resetTokenExpiry,
      },
    });

    const { sendTransactionalEmail, appBaseUrl } = await import("@/lib/email/mailer");
    const base = appBaseUrl();
    await sendTransactionalEmail({
      to: user.email,
      subject: "Reset your SB Vision password",
      text: `Hi,\n\nReset your password using this link (valid 1 hour):\n${base}/reset-password?token=${resetToken}\n\nIf you did not request this, ignore this email.`,
    });

    return successResponse({
      message: "If an account with that email exists, a password reset link has been sent.",
      ...(process.env.NODE_ENV === "development" && { resetToken }),
    });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    
    if (error.name === "ZodError") {
      return errorResponse(error.errors[0].message, 400);
    }

    return errorResponse(
      "Failed to process password reset request. Please try again.",
      500
    );
  }
}
