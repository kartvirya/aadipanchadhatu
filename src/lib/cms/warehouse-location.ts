import type { PrismaClient } from "@prisma/client";
import { SB_VISION_HQ, SB_VISION_STORE_WAREHOUSE_NOTE } from "@/lib/site-location";
import { safeCmsLoad } from "./safe-cms-load";

export const WAREHOUSE_LOCATION_SETTING_KEY = "warehouse_location";

export type WarehouseLocationRecord = {
  lat: number;
  lng: number;
  zoom: number;
  /** Short line shown under “Store & warehouse” (e.g. city). */
  addressLine?: string;
  /** Paragraph explaining showroom / pickup (optional override). */
  locationNote?: string;
};

function finiteNum(x: unknown): x is number {
  return typeof x === "number" && Number.isFinite(x);
}

export function defaultWarehouseLocation(): WarehouseLocationRecord {
  return {
    lat: SB_VISION_HQ.lat,
    lng: SB_VISION_HQ.lng,
    zoom: SB_VISION_HQ.zoom,
    addressLine: "Kathmandu, Nepal",
    locationNote: SB_VISION_STORE_WAREHOUSE_NOTE,
  };
}

export function parseWarehouseLocationJson(raw: string | null | undefined): WarehouseLocationRecord {
  if (raw == null || raw === "") return defaultWarehouseLocation();
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    const lat = v.lat;
    const lng = v.lng;
    const zoom = v.zoom;
    const addressLine = typeof v.addressLine === "string" ? v.addressLine : undefined;
    const locationNote = typeof v.locationNote === "string" ? v.locationNote : undefined;
    if (!finiteNum(lat) || !finiteNum(lng)) return defaultWarehouseLocation();
    const z = finiteNum(zoom) && zoom > 0 && zoom <= 22 ? zoom : SB_VISION_HQ.zoom;
    return {
      lat,
      lng,
      zoom: z,
      addressLine,
      locationNote,
    };
  } catch {
    return defaultWarehouseLocation();
  }
}

async function loadWarehouseFromDatabase(
  prisma: PrismaClient
): Promise<WarehouseLocationRecord> {
  const row = await prisma.siteSetting.findUnique({
    where: { key: WAREHOUSE_LOCATION_SETTING_KEY },
    select: { value: true },
  });
  return parseWarehouseLocationJson(row?.value ?? null);
}

export async function getWarehouseLocationFromDb(
  prisma: PrismaClient
): Promise<WarehouseLocationRecord> {
  return safeCmsLoad(loadWarehouseFromDatabase, prisma, defaultWarehouseLocation());
}
