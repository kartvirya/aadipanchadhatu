import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/client";
import { z } from "zod";
import { requireAdminJson } from "@/lib/auth/admin-api";

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
});

// GET /api/v1/admin/comments - Get all comments for admin
export async function GET(request: Request) {
  const auth = await requireAdminJson();
  if (auth.ok === false) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const parsed = listQuerySchema.safeParse(
      Object.fromEntries(searchParams.entries())
    );
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const { page, limit, status } = parsed.data;

    const where = status ? { status } : {};

    const [comments, total] = await Promise.all([
      prisma.blogComment.findMany({
        where,
        include: {
          user: {
            select: {
              fullName: true,
              email: true,
            },
          },
          blog: {
            select: {
              title: true,
              slug: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blogComment.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        comments,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Error fetching comments:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2021" || error.code === "P2022") {
        return NextResponse.json(
          {
            error: "Database schema may be out of date. Ensure migrations have been applied.",
            code: error.code,
          },
          { status: 503 }
        );
      }
    }
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/admin/comments - Bulk delete comments
export async function DELETE(request: Request) {
  const auth = await requireAdminJson();
  if (auth.ok === false) return auth.response;

  try {
    const { ids } = await request.json();

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: "Comment IDs are required" },
        { status: 400 }
      );
    }

    await prisma.blogComment.deleteMany({
      where: {
        id: {
          in: ids,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `${ids.length} comments deleted successfully`,
    });
  } catch (error) {
    console.error("Error deleting comments:", error);
    return NextResponse.json(
      { error: "Failed to delete comments" },
      { status: 500 }
    );
  }
}