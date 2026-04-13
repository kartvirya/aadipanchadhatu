import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { Prisma } from "@prisma/client";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/db/client";
import { generateSlug } from "@/lib/utils/slug";
import { createBrandSchema } from "@/lib/validations/brand.schema";
import { getPaginationParams, getPaginationResponse } from "@/lib/utils/pagination";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return errorResponse("Unauthorized", 401);
    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const sp = request.nextUrl.searchParams;
    const page = Number(sp.get("page") || 1);
    const limit = Number(sp.get("limit") || 20);
    const search = sp.get("search") || undefined;
    const status = sp.get("status") || undefined;
    const sortBy = sp.get("sortBy") || "displayOrder";
    const sortOrder = (sp.get("sortOrder") || "asc") as "asc" | "desc";
    const { page: pageNum, limit: limitNum } = getPaginationParams(page, limit);

    const where: Prisma.BrandWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { slug: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(status === "active" && { isActive: true }),
      ...(status === "inactive" && { isActive: false }),
    };

    const orderBy: Prisma.BrandOrderByWithRelationInput =
      sortBy === "name"
        ? { name: sortOrder }
        : sortBy === "createdAt"
          ? { createdAt: sortOrder }
          : { displayOrder: sortOrder };

    const brandModel = (prisma as unknown as { brand?: any }).brand;
    if (!brandModel) {
      return errorResponse(
        "Brand model is not available in current Prisma client. Run `npx prisma generate` and restart dev server.",
        500
      );
    }

    const [rows, total] = await Promise.all([
      brandModel.findMany({
        where,
        orderBy,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      brandModel.count({ where }),
    ]);

    return successResponse(getPaginationResponse(rows, total, pageNum, limitNum));
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch brands", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return errorResponse("Unauthorized", 401);
    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const body = await request.json();
    const validated = createBrandSchema.parse(body);
    const slug = validated.slug || generateSlug(validated.name);

    const brandModel = (prisma as unknown as { brand?: any }).brand;
    if (!brandModel) {
      return errorResponse(
        "Brand model is not available in current Prisma client. Run `npx prisma generate` and restart dev server.",
        500
      );
    }

    const brand = await brandModel.create({
      data: {
        name: validated.name,
        slug,
        description: validated.description ?? undefined,
        logoUrl: validated.logoUrl ?? undefined,
        displayOrder: validated.displayOrder ?? 0,
        isActive: validated.isActive ?? true,
      },
    });

    return successResponse(brand, "Brand created successfully", 201);
  } catch (error: any) {
    if (error.name === "ZodError") return errorResponse("Validation error", 400, error.errors);
    return errorResponse(error.message || "Failed to create brand", 500);
  }
}
