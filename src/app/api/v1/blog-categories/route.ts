import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const categories = await prisma.blogCategory.findMany({
      include: {
        _count: {
          select: { blogs: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return successResponse(categories);
  } catch (error: any) {
    return errorResponse(error.message || "Failed to fetch blog categories", 500);
  }
}
