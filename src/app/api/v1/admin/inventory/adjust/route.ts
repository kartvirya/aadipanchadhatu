import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { adjustInventory } from "@/lib/services/inventory.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const adjustInventorySchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().optional(),
  quantity: z.number().int(),
  transactionType: z.enum(["purchase", "adjustment", "return"]),
  notes: z.string().optional(),
  referenceType: z.string().optional(),
  referenceId: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin();
    const body = await request.json();
    const validatedData = adjustInventorySchema.parse(body);

    const transaction = await adjustInventory(
      validatedData.productId,
      validatedData.quantity,
      validatedData.transactionType,
      validatedData.notes,
      user.id,
      validatedData.referenceType,
      validatedData.referenceId,
      validatedData.variantId
    );

    return successResponse(transaction, "Inventory adjusted successfully");
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to adjust inventory", 500);
  }
}
