import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { createCategorySchema, updateCategorySchema } from "@/lib/validations/category.schema";
import { prisma } from "@/lib/db/client";
import { generateSlug } from "@/lib/utils/slug";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getPaginationParams, getPaginationResponse } from "@/lib/utils/pagination";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    // Check authentication directly (avoid redirect in API routes)
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const searchParams = request.nextUrl.searchParams;
    const page = searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1;
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 20;
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const parentId = searchParams.get("parentId") || undefined;
    const sortBy = searchParams.get("sortBy") || "displayOrder";
    const sortOrder = searchParams.get("sortOrder") || "asc";
    const exportType = searchParams.get("export");

    const { page: pageNum, limit: limitNum } = getPaginationParams(page, limit);

    const where: Prisma.CategoryWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { slug: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(status === "active" && { isActive: true }),
      ...(status === "inactive" && { isActive: false }),
      ...(parentId === "null" && { parentId: null }),
      ...(parentId && parentId !== "null" && { parentId }),
    };

    const orderBy: Prisma.CategoryOrderByWithRelationInput = {};
    if (sortBy === "name") {
      orderBy.name = sortOrder as "asc" | "desc";
    } else if (sortBy === "createdAt") {
      orderBy.createdAt = sortOrder as "asc" | "desc";
    } else {
      orderBy.displayOrder = sortOrder as "asc" | "desc";
    }

    if (exportType === "csv") {
      const exportRows = await prisma.category.findMany({
        where,
        select: {
          id: true,
          name: true,
        },
        orderBy,
      });

      const csvBody = [
        "category_id,category_name",
        ...exportRows.map((row) => `"${row.id}","${String(row.name).replace(/"/g, '""')}"`),
      ].join("\n");

      return new Response(csvBody, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="categories-export.csv"',
          "Cache-Control": "no-store",
        },
      });
    }

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        include: {
          _count: {
            select: { products: true },
          },
          parent: true,
        },
        orderBy,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.category.count({ where }),
    ]);

    const result = getPaginationResponse(categories, total, pageNum, limitNum);
    return successResponse(result);
  } catch (error: any) {
    console.error("Error fetching categories:", error);
    return errorResponse(error.message || "Failed to fetch categories", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication directly (avoid redirect in API routes)
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const body = await request.json();
    const validatedData = createCategorySchema.parse(body);

    const slug = validatedData.slug || generateSlug(validatedData.name);
    const { parentId, ...rest } = validatedData;

    const category = await prisma.category.create({
      data: {
        name: validatedData.name,
        slug,
        description: rest.description ?? undefined,
        imageUrl: rest.imageUrl ?? undefined,
        displayOrder: rest.displayOrder ?? 0,
        isActive: rest.isActive ?? true,
        isPopular: rest.isPopular ?? false,
        parent: parentId ? { connect: { id: parentId } } : undefined,
      },
    });

    return successResponse(category, "Category created successfully", 201);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Error creating category:", error);
    return errorResponse(error.message || "Failed to create category", 500);
  }
}
