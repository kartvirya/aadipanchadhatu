import { NextRequest } from "next/server";
import { calculateShippingCost } from "@/lib/integrations/elitelogistics/client";
import type { ShippingAddress } from "@/lib/integrations/elitelogistics/types";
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

    const destination: ShippingAddress = {
      name: validatedData.destination.name,
      phone: validatedData.destination.phone,
      addressLine1: validatedData.destination.addressLine1,
      addressLine2: validatedData.destination.addressLine2,
      city: validatedData.destination.city,
      state: validatedData.destination.state,
      postalCode: validatedData.destination.postalCode,
      country: validatedData.destination.country ?? "Nepal",
    };

    const result = await calculateShippingCost({
      weight: validatedData.weight,
      destination,
    });

    return successResponse(result);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    return errorResponse(error.message || "Failed to calculate shipping", 500);
  }
}
