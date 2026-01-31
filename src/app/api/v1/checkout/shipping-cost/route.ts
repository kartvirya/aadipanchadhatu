import { NextRequest } from "next/server";
import { calculateShippingCost } from "@/lib/integrations/elitelogistics/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const calculateShippingSchema = z.object({
  weight: z.number().positive(),
  destination: z.object({
    name: z.string(),
    phone: z.string(),
    addressLine1: z.string(),
    addressLine2: z.string().optional(),
    city: z.string(),
    state: z.string().optional(),
    postalCode: z.string(),
    country: z.string().default("Nepal"),
  }),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = calculateShippingSchema.parse(body);

    const result = await calculateShippingCost({
      weight: validatedData.weight,
      destination: validatedData.destination,
    });

    return successResponse(result);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to calculate shipping", 500);
  }
}
