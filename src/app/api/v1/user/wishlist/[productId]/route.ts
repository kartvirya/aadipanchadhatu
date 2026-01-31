import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const resolvedParams = await params;
    const user = await requireAuth();

    await prisma.wishlistItem.delete({
      where: {
        userId_productId: {
          userId: user.id,
          productId: resolvedParams.productId,
        },
      },
    });

    return successResponse(null, "Removed from wishlist");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to remove from wishlist", 500);
  }
}
