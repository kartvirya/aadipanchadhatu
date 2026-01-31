import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { verifyEmailSchema } from "@/lib/validations/auth.schema";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = verifyEmailSchema.parse(body);

    // Find user with matching verification token
    const user = await prisma.user.findFirst({
      where: {
        emailVerificationToken: validatedData.token,
        emailVerified: false,
      },
    });

    if (!user) {
      return errorResponse(
        "Invalid verification token or email already verified.",
        400
      );
    }

    // Mark email as verified and clear token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerificationToken: null,
      },
    });

    return successResponse({
      message: "Email verified successfully! You can now login to your account.",
    });
  } catch (error: any) {
    console.error("Email verification error:", error);
    
    if (error.name === "ZodError") {
      return errorResponse(error.errors[0].message, 400);
    }

    return errorResponse(
      "Failed to verify email. Please try again.",
      500
    );
  }
}
