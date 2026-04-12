import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const parentIdParam = searchParams.get("parentId");
    const parentFilter =
      parentIdParam === ""
        ? { parentId: null }
        : parentIdParam
          ? { parentId: parentIdParam }
          : {};

    const popularOnly = searchParams.get("popularOnly") === "true";

    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
        ...(popularOnly ? { isPopular: true } : {}),
        ...parentFilter,
      },
      include: {
        _count: {
          select: { 
            products: {
              where: {
                status: 'published',
                stockQuantity: {
                  gt: 0
                }
              }
            }
          },
        },
      },
      orderBy: { displayOrder: "asc" },
    });

    return successResponse(categories);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch categories", 500);
  }
}
