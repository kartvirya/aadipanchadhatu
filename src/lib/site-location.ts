/**
 * SB Vision retail store and warehouse — default map pin (overridable via site settings).
 * Original reference: https://www.google.com/maps/@27.721728,85.344256,14z
 */
export const SB_VISION_HQ = {
  lat: 27.721728,
  lng: 85.344256,
  zoom: 14,
} as const;

export function googleMapsViewUrlFor(lat: number, lng: number, zoom: number): string {
  return `https://www.google.com/maps/@${lat},${lng},${zoom}z`;
}

/** iframe src — no Maps Embed API key required */
export function googleMapsEmbedUrlFor(lat: number, lng: number, zoom: number): string {
  return `https://maps.google.com/maps?q=${lat},+${lng}&z=${zoom}&output=embed&hl=en`;
}

export function sbVisionGoogleMapsViewUrl(): string {
  const { lat, lng, zoom } = SB_VISION_HQ;
  return googleMapsViewUrlFor(lat, lng, zoom);
}

export function sbVisionGoogleMapsEmbedUrl(): string {
  const { lat, lng, zoom } = SB_VISION_HQ;
  return googleMapsEmbedUrlFor(lat, lng, zoom);
}

export const SB_VISION_STORE_WAREHOUSE_NOTE =
  "Our showroom, warehouse, and customer pickup share this address.";
