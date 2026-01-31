import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { addProductImage } from "@/lib/services/product.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const addImageSchema = z.object({
  imageUrl: z.string().min(1, "Image URL is required").refine(
    (url) => {
      // Accept full URLs (http/https)
      if (url.startsWith('http://') || url.startsWith('https://')) {
        try {
          new URL(url);
          return true;
        } catch {
          return false;
        }
      }
      // Accept relative paths starting with /
      if (url.startsWith('/')) {
        return true;
      }
      return false;
    },
    {
      message: "Image URL must be a valid URL (http:// or https://) or a relative path starting with /",
    }
  ),
  altText: z.string().optional(),
  isPrimary: z.boolean().default(false),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();

    const { id } = await Promise.resolve(params);
    const body = await request.json();
    const validatedData = addImageSchema.parse(body);

    const image = await addProductImage(
      id,
      validatedData.imageUrl,
      validatedData.altText,
      validatedData.isPrimary
    );

    return successResponse(image, "Image added successfully", 201);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to add image", 500);
  }
}
