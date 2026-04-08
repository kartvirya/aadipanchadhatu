import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const createLocationSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    const locations = await prisma.inventoryLocation.findMany({
      orderBy: { createdAt: "desc" },
    });
    return successResponse(locations);
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    return errorResponse(error.message || "Failed to fetch locations", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const validated = createLocationSchema.parse(body);
    const location = await prisma.inventoryLocation.create({
      data: {
        name: validated.name,
        code: validated.code.toUpperCase(),
        description: validated.description,
        isActive: validated.isActive ?? true,
      },
    });
    return successResponse(location, "Location created successfully", 201);
  } catch (error: any) {
    if (error.message === "Unauthorized") return errorResponse("Unauthorized", 401);
    if (error.name === "ZodError") return errorResponse("Validation error", 400, error.errors);
    return errorResponse(error.message || "Failed to create location", 500);
  }
}
