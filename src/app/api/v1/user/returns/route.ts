import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse, unauthorizedResponse } from "@/lib/utils/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";

/**
 * @route GET /api/v1/user/returns
 * @desc List all return requests for the current user
 * @access Private
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const skip = (page - 1) * limit;

    const where: { userId: string; status?: string } = {
      userId: session.user.id,
    };
    if (status) where.status = status;

    const [returns, total] = await Promise.all([
      prisma.orderReturn.findMany({
        where,
        include: {
          items: {
            include: {
              orderItem: {
                include: {
                  product: {
                    select: {
                      id: true,
                      title: true,
                      slug: true,
                      images: {
                        where: { isPrimary: true },
                        take: 1,
                        select: { imageUrl: true },
                      },
                    },
                  },
                },
              },
            },
          },
          order: {
            select: {
              id: true,
              orderNumber: true,
              totalAmount: true,
              status: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.orderReturn.count({ where }),
    ]);

    return NextResponse.json(
      successResponse({
        returns,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      })
    );
  } catch (error: any) {
    console.error("Get user returns error:", error);
    return NextResponse.json(errorResponse(error.message || "Failed to get returns"), {
      status: 500,
    });
  }
}
