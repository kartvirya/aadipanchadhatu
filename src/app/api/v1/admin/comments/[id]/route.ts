import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { z } from "zod";
import { requireAdminJson } from "@/lib/auth/admin-api";

// Comment management schema
const updateCommentSchema = z.object({
  status: z.enum(["approved", "pending", "rejected"]).optional(),
});

// GET /api/v1/admin/comments/[id] - Get comment by ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminJson();
  if (auth.ok === false) return auth.response;

  try {
    const { id } = await params;

    const comment = await prisma.blogComment.findUnique({
      where: { id },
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
    });

    if (!comment) {
      return NextResponse.json(
        { error: "Comment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: comment,
    });
  } catch (error) {
    console.error("Error fetching comment:", error);
    return NextResponse.json(
      { error: "Failed to fetch comment" },
      { status: 500 }
    );
  }
}

// PATCH /api/v1/admin/comments/[id] - Update comment status
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminJson();
  if (auth.ok === false) return auth.response;

  try {
    const { id } = await params;
    const body = await request.json();

    // Validate request body
    const validatedData = updateCommentSchema.parse(body);

    // Check if comment exists
    const existingComment = await prisma.blogComment.findUnique({
      where: { id },
    });

    if (!existingComment) {
      return NextResponse.json(
        { error: "Comment not found" },
        { status: 404 }
      );
    }

    // Update the comment
    const updatedComment = await prisma.blogComment.update({
      where: { id },
      data: validatedData,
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
    });

    return NextResponse.json({
      success: true,
      data: updatedComment,
      message: "Comment updated successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error updating comment:", error);
    return NextResponse.json(
      { error: "Failed to update comment" },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/admin/comments/[id] - Delete comment
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminJson();
  if (auth.ok === false) return auth.response;

  try {
    const { id } = await params;

    // Check if comment exists
    const existingComment = await prisma.blogComment.findUnique({
      where: { id },
    });

    if (!existingComment) {
      return NextResponse.json(
        { error: "Comment not found" },
        { status: 404 }
      );
    }

    // Delete the comment
    await prisma.blogComment.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return NextResponse.json(
      { error: "Failed to delete comment" },
      { status: 500 }
    );
  }
}