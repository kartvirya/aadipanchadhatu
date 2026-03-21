import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";

/**
 * @route DELETE /api/v1/user/recently-viewed/clear
 * @desc Clear recently viewed products
 * @access Private/Public
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    const sessionId = req.cookies.get("sessionId")?.value;

    if (!userId && !sessionId) {
      return NextResponse.json(errorResponse("No session found"), { status: 400 });
    }

    await prisma.recentlyViewed.deleteMany({
      where: userId ? { userId } : { sessionId },
    });

    return NextResponse.json(
      successResponse({ message: "Recently viewed products cleared successfully" })
    );
  } catch (error: any) {
    console.error("Clear recently viewed error:", error);
    return NextResponse.json(
      errorResponse(error.message || "Failed to clear recently viewed products"),
      { status: 500 }
    );
  }
}
