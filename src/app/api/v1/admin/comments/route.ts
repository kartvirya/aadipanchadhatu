import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { z } from "zod";
import { requireAdminJson } from "@/lib/auth/admin-api";

// Comment management schema
const updateCommentSchema = z.object({
  status: z.enum(["approved", "pending", "rejected"]).optional(),
});

// GET /api/v1/admin/comments - Get all comments for admin
export async function GET(request: Request) {
  const auth = await requireAdminJson();
  if (auth.ok === false) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status") || undefined;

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