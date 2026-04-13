import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/db/client";
import { updateBrandSchema } from "@/lib/validations/brand.schema";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

async function ensureAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { ok: false as const, status: 401, message: "Unauthorized" };
  if (session.user.role !== "admin" && session.user.role !== "staff") {
    return { ok: false as const, status: 403, message: "Forbidden: Admin access required" };
  }
  return { ok: true as const };
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await ensureAdmin();
    if (!auth.ok) return errorResponse(auth.message, auth.status);
    const brandModel = (prisma as unknown as { brand?: any }).brand;
    if (!brandModel) {
      return errorResponse(
        "Brand model is not available in current Prisma client. Run `npx prisma generate` and restart dev server.",
        500
      );
    }
    const { id } = await params;
    const brand = await brandModel.findUnique({ where: { id } });
    if (!brand) return errorResponse("Brand not found", 404);
    return successResponse(brand);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch brand", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await ensureAdmin();
    if (!auth.ok) return errorResponse(auth.message, auth.status);
    const brandModel = (prisma as unknown as { brand?: any }).brand;
    if (!brandModel) {
      return errorResponse(
        "Brand model is not available in current Prisma client. Run `npx prisma generate` and restart dev server.",
        500
      );
    }
    const { id } = await params;
    const body = await request.json();
    const validated = updateBrandSchema.parse(body);

    const brand = await brandModel.update({
      where: { id },
      data: {
        ...(validated.name !== undefined && { name: validated.name }),
        ...(validated.slug !== undefined && { slug: validated.slug }),
        ...(validated.description !== undefined && { description: validated.description }),
        ...(validated.logoUrl !== undefined && { logoUrl: validated.logoUrl }),
        ...(validated.displayOrder !== undefined && { displayOrder: validated.displayOrder }),
        ...(validated.isActive !== undefined && { isActive: validated.isActive }),
      },
    });

    return successResponse(brand, "Brand updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") return errorResponse("Validation error", 400, error.errors);
    return errorResponse(error.message || "Failed to update brand", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await ensureAdmin();
    if (!auth.ok) return errorResponse(auth.message, auth.status);
    const brandModel = (prisma as unknown as { brand?: any }).brand;
    if (!brandModel) {
      return errorResponse(
        "Brand model is not available in current Prisma client. Run `npx prisma generate` and restart dev server.",
        500
      );
    }
    const { id } = await params;
    await brandModel.delete({ where: { id } });
    return successResponse({ id }, "Brand deleted successfully");
  } catch (error: any) {
    return errorResponse(error.message || "Failed to delete brand", 500);
  }
}
