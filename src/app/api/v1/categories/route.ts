import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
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
