import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import bcrypt from "bcryptjs";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const validatedData = changePasswordSchema.parse(body);

    // Get current user with password
    const currentUser = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!currentUser) {
      return errorResponse("User not found", 404);
    }

    if (!currentUser.passwordHash) {
      return errorResponse(
        "This account uses Google sign-in. Set a password first via Forgot password, or keep signing in with Google.",
        400
      );
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      validatedData.currentPassword,
      currentUser.passwordHash
    );

    if (!isPasswordValid) {
      return errorResponse("Current password is incorrect", 400);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(validatedData.newPassword, 10);

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashedPassword },
    });

    return successResponse(null, "Password changed successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to change password", 500);
  }
}
