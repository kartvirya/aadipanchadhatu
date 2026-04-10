import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { updateProfileSchema } from "@/lib/validations/auth.schema";
import crypto from "crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }
    const user = session.user;

    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        emailVerified: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            orders: true,
            addresses: true,
            wishlistItems: true,
          },
        },
      },
    });

    return successResponse(userData);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch profile", 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const validatedData = updateProfileSchema.parse(body);

    // Check if email is being changed
    let emailChanged = false;
    let emailVerificationToken = null;
    
    if (validatedData.email && validatedData.email !== user.email) {
      // Check if new email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: validatedData.email },
      });

      if (existingUser) {
        return errorResponse("Email already in use", 400);
      }

      emailChanged = true;
      emailVerificationToken = crypto.randomBytes(32).toString("hex");
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...validatedData,
        ...(emailChanged && {
          emailVerified: false,
          emailVerificationToken,
        }),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        emailVerified: true,
        updatedAt: true,
      },
    });

    if (emailChanged && emailVerificationToken && validatedData.email) {
      const { sendTransactionalEmail, appBaseUrl } = await import("@/lib/email/mailer");
      await sendTransactionalEmail({
        to: validatedData.email,
        subject: "Verify your new email — SB Vision",
        text: `Please confirm your new email:\n${appBaseUrl()}/verify-email?token=${emailVerificationToken}`,
      });
    }

    return successResponse(
      {
        user: updated,
        ...(emailChanged && {
          message: "Profile updated. Please verify your new email address.",
        }),
      },
      emailChanged 
        ? "Profile updated. Please verify your new email." 
        : "Profile updated successfully"
    );
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update profile", 500);
  }
}
