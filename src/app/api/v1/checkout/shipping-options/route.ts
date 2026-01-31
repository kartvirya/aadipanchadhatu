import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const shippingRequestSchema = z.object({
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(1),
  weight: z.number().optional().default(1), // kg
  value: z.number().min(0), // order value for insurance
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { city, state, postalCode, weight, value } = shippingRequestSchema.parse(body);

    // Define shipping options based on location
    const shippingOptions = [
      {
        id: "standard",
        name: "Standard Delivery",
        description: "Delivery within 3-5 business days",
        cost: calculateShippingCost("standard", city, weight, value),
        estimatedDays: "3-5",
        carrier: "Local Courier",
      },
      {
        id: "express",
        name: "Express Delivery", 
        description: "Delivery within 1-2 business days",
        cost: calculateShippingCost("express", city, weight, value),
        estimatedDays: "1-2",
        carrier: "Elite Logistics",
      },
    ];

    // Filter options based on location availability
    const availableOptions = shippingOptions.filter(option => 
      isShippingAvailable(option.id, city, state)
    );

    return successResponse({
      options: availableOptions,
      location: { city, state, postalCode },
    });
  } catch (error: any) {
    return errorResponse(error.message || "Failed to get shipping options", 500);
  }
}

function calculateShippingCost(
  type: string, 
  city: string, 
  weight: number, 
  value: number
): number {
  let baseCost = 0;
  
  // Base costs by type
  if (type === "standard") {
    baseCost = 100;
  } else if (type === "express") {
    baseCost = 200;
  }

  // Add location-based charges
  const cityLower = city.toLowerCase();
  if (cityLower.includes("kathmandu") || cityLower.includes("lalitpur") || cityLower.includes("bhaktapur")) {
    // Valley - no extra charge
  } else {
    baseCost += 50; // Outside valley charge
  }

  // Weight-based charges (above 1kg)
  if (weight > 1) {
    baseCost += Math.ceil(weight - 1) * 20;
  }

  // Insurance for high-value items
  if (value > 10000) {
    baseCost += Math.ceil(value / 10000) * 25;
  }

  return baseCost;
}

function isShippingAvailable(type: string, city: string, state?: string): boolean {
  // For now, assume all shipping types are available everywhere in Nepal
  return true;
}