import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getWarehouseLocationFromDb } from "@/lib/cms/warehouse-location";

/**
 * Public warehouse map pin — used by checkout pricing and storefront UIs.
 */
export async function GET() {
  try {
    const w = await getWarehouseLocationFromDb(prisma);
    return successResponse({
      lat: w.lat,
      lng: w.lng,
      zoom: w.zoom,
      addressLine: w.addressLine ?? null,
      locationNote: w.locationNote ?? null,
    });
  } catch (e: unknown) {
    console.error("GET /cms/warehouse", e);
    return errorResponse(
      e instanceof Error ? e.message : "Failed to load warehouse location",
      500
    );
  }
}
