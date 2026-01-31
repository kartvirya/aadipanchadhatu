import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const updateRoleSchema = z.object({
  role: z.enum(["customer", "admin", "staff"]),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await requireAdmin();

    const body = await request.json();
    const validatedData = updateRoleSchema.parse(body);

    const user = await prisma.user.update({
      where: { id: resolvedParams.id },
      data: { role: validatedData.role },
      select: {
        id: true,
        email: true,
        role: true,
      },
    });

    return successResponse(user, "User role updated successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update user role", 500);
  }
}
