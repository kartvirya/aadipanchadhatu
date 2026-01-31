import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { resetPasswordSchema } from "@/lib/validations/auth.schema";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = resetPasswordSchema.parse(body);

    // Find user with valid reset token
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: validatedData.token,
        passwordResetExpiry: {
          gt: new Date(), // Token not expired
        },
      },
    });

    if (!user) {
      return errorResponse(
        "Invalid or expired password reset token. Please request a new one.",
        400
      );
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Update password and clear reset token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashedPassword,
        passwordResetToken: null,
        passwordResetExpiry: null,
      },
    });

    return successResponse({
      message: "Password reset successful! You can now login with your new password.",
    });
  } catch (error: any) {
    console.error("Reset password error:", error);
    
    if (error.name === "ZodError") {
      return errorResponse(error.errors[0].message, 400);
    }

    return errorResponse(
      "Failed to reset password. Please try again.",
      500
    );
  }
}
