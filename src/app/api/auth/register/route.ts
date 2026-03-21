import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { registerSchema } from "@/lib/validations/auth.schema";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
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
        email: validatedData.email,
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

    const { sendTransactionalEmail, appBaseUrl } = await import("@/lib/email/mailer");
    const base = appBaseUrl();
    await sendTransactionalEmail({
      to: user.email,
      subject: "Verify your SB Vision account",
      text: `Hi ${user.fullName || ""},\n\nPlease verify your email by opening:\n${base}/verify-email?token=${emailVerificationToken}\n\nIf you did not register, ignore this message.`,
    });

    return successResponse(
      { user },
      "Registration successful! Please check your email to verify your account.",
      201
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    
    if (error.name === "ZodError") {
      return errorResponse(error.errors[0].message, 400);
    }

    return errorResponse(
      error.message || "Registration failed. Please try again.",
      500
    );
  }
}
