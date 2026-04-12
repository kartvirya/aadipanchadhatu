/**
 * SB Vision retail store and warehouse — single physical site (shared map pin).
 * Coordinates from: https://www.google.com/maps/@27.721728,85.344256,14z
 */
export const SB_VISION_HQ = {
  lat: 27.721728,
  lng: 85.344256,
  zoom: 14,
} as const;

export function sbVisionGoogleMapsViewUrl(): string {
  const { lat, lng, zoom } = SB_VISION_HQ;
  return `https://www.google.com/maps/@${lat},${lng},${zoom}z`;
}

/** iframe src — no Maps Embed API key required */
export function sbVisionGoogleMapsEmbedUrl(): string {
  const { lat, lng, zoom } = SB_VISION_HQ;
  return `https://maps.google.com/maps?q=${lat},+${lng}&z=${zoom}&output=embed&hl=en`;
}

export const SB_VISION_STORE_WAREHOUSE_NOTE =
  "Our showroom, warehouse, and customer pickup share this address.";
