import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import {
  autoAttachUploadedImagesToProductsBySku,
  normalizeMediaDirectory,
  processMediaUploads,
} from "@/lib/utils/media-upload";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const formData = await request.formData();
    const directory = normalizeMediaDirectory(formData.get("directory")?.toString());

    const files: File[] = [];
    for (const [, value] of Array.from(formData.entries())) {
      if (value instanceof File && value.size > 0) {
        files.push(value);
      }
    }

    if (files.length === 0) {
      return errorResponse("No files provided", 400);
    }

    const { items, errors } = await processMediaUploads(files, directory);
    const autoLinked = await autoAttachUploadedImagesToProductsBySku(items, directory);

    if (items.length === 0) {
      return errorResponse(errors.join(" ") || "No files could be uploaded", 400);
    }

    const autoLinkMsg =
      autoLinked.linked > 0
        ? ` Auto-attached ${autoLinked.linked} image(s) to products by SKU prefix.`
        : "";

    return successResponse(
      {
        directory,
        items,
        errors,
        autoLinked,
      },
      errors.length
        ? `Uploaded ${items.length} file(s) with ${errors.length} note(s).${autoLinkMsg}`
        : `Uploaded ${items.length} file(s).${autoLinkMsg}`,
    );
  } catch (error: unknown) {
    console.error("Media upload error:", error);
    const message = error instanceof Error ? error.message : "Failed to upload media";
    return errorResponse(message, 500);
  }
}
