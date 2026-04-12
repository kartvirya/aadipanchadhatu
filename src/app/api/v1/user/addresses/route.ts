import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/utils";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const createAddressSchema = z.object({
  type: z.enum(["shipping", "billing"]),
  fullName: z.string().min(1),
  phone: z.string().min(1),
  addressLine1: z.string().min(1),
  addressLine2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(1),
  country: z.string().default("Nepal"),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  isDefault: z.boolean().default(false),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    const addresses = await prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    return successResponse(addresses);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch addresses", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const validatedData = createAddressSchema.parse(body);

    // If this is set as default, unset other defaults of the same type
    if (validatedData.isDefault) {
      await prisma.address.updateMany({
        where: {
          userId: user.id,
          type: validatedData.type,
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        type: validatedData.type,
        fullName: validatedData.fullName,
        phone: validatedData.phone,
        addressLine1: validatedData.addressLine1,
        addressLine2: validatedData.addressLine2 ?? null,
        city: validatedData.city,
        state: validatedData.state ?? null,
        postalCode: validatedData.postalCode,
        country: validatedData.country ?? "Nepal",
        latitude: validatedData.latitude ?? null,
        longitude: validatedData.longitude ?? null,
        isDefault: validatedData.isDefault ?? false,
      },
    });

    return successResponse(address, "Address added successfully", 201);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to add address", 500);
  }
}
