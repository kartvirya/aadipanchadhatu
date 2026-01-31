import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { saveUploadedFile, validateImageFile } from "@/lib/utils/file-upload";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    // Check authentication directly (avoid redirect in API routes)
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file || !(file instanceof File)) {
      return errorResponse("No file provided or invalid file", 400);
    }

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      return errorResponse(validation.error || "Invalid file", 400);
    }

    // Determine directory based on type
    const type = formData.get("type")?.toString() || "products";
    const directory = `uploads/${type}`;

    // Save file
    const fileUrl = await saveUploadedFile(file, directory);

    return successResponse({ url: fileUrl }, "File uploaded successfully");
  } catch (error: any) {
    console.error("Upload error:", error);
    if (error.message === "Unauthorized" || error.digest === "NEXT_REDIRECT") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to upload file", 500);
  }
}
