import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse, notFoundResponse, forbiddenResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const updateAddressSchema = z.object({
  fullName: z.string().min(1).optional(),
  phone: z.string().min(1).optional(),
  addressLine1: z.string().min(1).optional(),
  addressLine2: z.string().optional(),
  city: z.string().min(1).optional(),
  state: z.string().optional(),
  postalCode: z.string().min(1).optional(),
  country: z.string().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  isDefault: z.boolean().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const user = await requireAuth();
    const body = await request.json();
    const validatedData = updateAddressSchema.parse(body);

    // Verify address belongs to user
    const address = await prisma.address.findUnique({
      where: { id: resolvedParams.id },
    });

    if (!address) {
      return notFoundResponse("Address not found");
    }

    if (address.userId !== user.id) {
      return forbiddenResponse("You don't have access to this address");
    }

    // If setting as default, unset other defaults of the same type
    if (validatedData.isDefault) {
      await prisma.address.updateMany({
        where: {
          userId: user.id,
          type: address.type,
          isDefault: true,
          id: { not: resolvedParams.id },
        },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.address.update({
      where: { id: resolvedParams.id },
      data: validatedData,
    });

    return successResponse(updated, "Address updated successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to update address", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const user = await requireAuth();

    // Verify address belongs to user
    const address = await prisma.address.findUnique({
      where: { id: resolvedParams.id },
    });

    if (!address) {
      return notFoundResponse("Address not found");
    }

    if (address.userId !== user.id) {
      return forbiddenResponse("You don't have access to this address");
    }

    await prisma.address.delete({
      where: { id: resolvedParams.id },
    });

    return successResponse(null, "Address deleted successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to delete address", 500);
  }
}
