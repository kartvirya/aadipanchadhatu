import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

const NOMINATIM = "https://nominatim.openstreetmap.org/reverse";

function parseCoord(v: string | null): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/**
 * Reverse geocode (server-side) for address autofill from map coordinates.
 * Uses OpenStreetMap Nominatim; identify the app per https://operations.osmfoundation.org/policies/nominatim/
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = parseCoord(searchParams.get("lat"));
    const lng = parseCoord(searchParams.get("lng"));
    if (lat == null || lng == null || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return errorResponse("Valid lat and lng query parameters are required", 400);
    }

    const url = `${NOMINATIM}?lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lng))}&format=json`;
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "SBVision-Ecommerce/1.0 (https://sbvision.com.np)",
      },
    });

    if (!res.ok) {
      return errorResponse("Geocoding service unavailable", 502);
    }

    const data = (await res.json()) as {
      display_name?: string;
      address?: Record<string, string>;
    };

    const a = data.address || {};
    const road = [a.house_number, a.road].filter(Boolean).join(" ").trim();
    const city =
      a.city || a.town || a.village || a.municipality || a.county || a.state_district || "";
    const state = a.state || a.province || "";
    const postalCode = a.postcode || "";
    const country = a.country || "";

    const addressLine1 =
      road ||
      [a.suburb, a.neighbourhood, a.quarter].filter(Boolean).join(", ") ||
      (data.display_name ? data.display_name.split(",").slice(0, 2).join(",").trim() : "");

    return successResponse({
      displayName: data.display_name || "",
      addressLine1: addressLine1 || data.display_name || "",
      city: city || "",
      state: state || undefined,
      postalCode: postalCode || undefined,
      country: country || undefined,
    });
  } catch (e: any) {
    return errorResponse(e?.message || "Reverse geocode failed", 500);
  }
}
