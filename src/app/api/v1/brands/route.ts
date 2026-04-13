import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const brandModel = (prisma as unknown as { brand?: any }).brand;
    if (!brandModel) {
      return errorResponse(
        "Brand model is not available in current Prisma client. Run `npx prisma generate` and restart dev server.",
        500
      );
    }
    const q = (request.nextUrl.searchParams.get("q") || "").trim();
    const brands = await brandModel.findMany({
      where: {
        isActive: true,
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { slug: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        description: true,
      },
    });
    return successResponse(brands);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch brands", 500);
  }
}
