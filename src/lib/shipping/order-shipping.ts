import { SB_VISION_HQ } from "@/lib/site-location";

/** Optional warehouse anchor for distance checks (from CMS). Defaults to SB_VISION_HQ. */
export type WarehouseCoords = { lat: number; lng: number };

/** Default delivery fee (Rs) when the cart includes any product that is not free shipping. */
export const DEFAULT_SHIPPING_FEE_RS = 100;
/** @deprecated Use DEFAULT_SHIPPING_FEE_RS */
export const DEFAULT_SHIPPING_FEE_NPR = DEFAULT_SHIPPING_FEE_RS;

/** Free delivery for free-shipping-only carts when the customer is within this distance of HQ (km). */
export const WAREHOUSE_FREE_DELIVERY_RADIUS_KM = 6;

export type CustomerCoordinates = {
  latitude?: number | null;
  longitude?: number | null;
};

function parseRadiusKm(): number {
  const raw = process.env.WAREHOUSE_FREE_DELIVERY_RADIUS_KM;
  if (raw == null || raw === "") return WAREHOUSE_FREE_DELIVERY_RADIUS_KM;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : WAREHOUSE_FREE_DELIVERY_RADIUS_KM;
}

/** Haversine distance in kilometres. */
export function distanceKmBetween(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function isWithinWarehouseFreeDeliveryRadius(
  coords: CustomerCoordinates,
  warehouse: WarehouseCoords = SB_VISION_HQ
): boolean {
  const lat = coords.latitude;
  const lng = coords.longitude;
  if (lat == null || lng == null || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return false;
  }
  const km = distanceKmBetween(lat, lng, warehouse.lat, warehouse.lng);
  return km <= parseRadiusKm();
}

/**
 * When every line is a free-shipping product, delivery is free only if we know the customer
 * is within `WAREHOUSE_FREE_DELIVERY_RADIUS_KM` of SB Vision HQ. If latitude/longitude are
 * missing, we keep the previous behaviour (free) so checkout still works without GPS/map pin.
 * Mixed carts always pay the default fee.
 */
export function shippingFeeForCartLines(
  lines: Array<{ productId: string; freeShipping?: boolean }>,
  defaultFee = DEFAULT_SHIPPING_FEE_RS,
  customer?: CustomerCoordinates,
  warehouse: WarehouseCoords = SB_VISION_HQ
): number {
  if (lines.length === 0) return 0;
  const allFree = lines.every((l) => l.freeShipping === true);
  if (!allFree) return defaultFee;

  const lat = customer?.latitude;
  const lng = customer?.longitude;
  const hasCoords =
    lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng);

  if (!hasCoords) {
    return 0;
  }

  return isWithinWarehouseFreeDeliveryRadius({ latitude: lat, longitude: lng }, warehouse)
    ? 0
    : defaultFee;
}
