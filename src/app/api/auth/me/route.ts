import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { successResponse, errorResponse, unauthorizedResponse } from "@/lib/utils/api-response";
import { prisma } from "@/lib/db/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse();
    }

    // Get full user details with relationships
    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
        addresses: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            addressLine1: true,
            addressLine2: true,
            city: true,
            state: true,
            postalCode: true,
            country: true,
            isDefault: true,
          },
        },
        _count: {
          select: {
            orders: true,
          },
        },
      },
    });

    if (!fullUser) {
      return unauthorizedResponse();
    }

    return successResponse({
      user: fullUser,
    });
  } catch (error: any) {
    console.error("Get current user error:", error);
    return errorResponse(
      "Failed to fetch user information.",
      500
    );
  }
}
