"use client";

import { MapPin, Navigation } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SB_VISION_HQ } from "@/lib/site-location";

/** SB Vision store & warehouse — default map center */
const DEFAULT_CENTER: [number, number] = [SB_VISION_HQ.lat, SB_VISION_HQ.lng];

export type AddressMapPickerProps = {
  markerLat: number | null;
  markerLng: number | null;
  onMarkerChange: (lat: number, lng: number) => void;
  onClear?: () => void;
  /** Optional: fill street / city / postal from pin via server reverse geocode */
  onSuggestAddress?: (suggestion: {
    addressLine1: string;
    city: string;
    postalCode?: string;
    state?: string;
    country?: string;
  }) => void;
  className?: string;
};

export default function AddressMapPicker({
  markerLat,
  markerLng,
  onMarkerChange,
  onClear,
  onSuggestAddress,
  className = "",
}: AddressMapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const leafletRef = useRef<any>(null);
  const onMarkerChangeRef = useRef(onMarkerChange);
  onMarkerChangeRef.current = onMarkerChange;

  const markerPosRef = useRef({ lat: markerLat, lng: markerLng });
  markerPosRef.current = { lat: markerLat, lng: markerLng };

  const [mapReady, setMapReady] = useState(false);
  const [geocodeBusy, setGeocodeBusy] = useState(false);
  const [geoHint, setGeoHint] = useState<string | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;
    const mapHolder: { current: import("leaflet").Map | null } = { current: null };

    void (async () => {
      const leafletMod = await import("leaflet");
      const L = (leafletMod as unknown as { default?: typeof leafletMod }).default ?? leafletMod;
      await import("leaflet/dist/leaflet.css");

      if (cancelled || !containerRef.current) return;

      delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: string })._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });

      leafletRef.current = L;
      const start = markerPosRef.current;
      const hasStart =
        start.lat != null &&
        start.lng != null &&
        Number.isFinite(start.lat) &&
        Number.isFinite(start.lng);

      const map = L.map(el, { scrollWheelZoom: true }).setView(
        hasStart ? ([start.lat!, start.lng!] as [number, number]) : DEFAULT_CENTER,
        hasStart ? 16 : SB_VISION_HQ.zoom
      );
      mapHolder.current = map;
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const placeMarker = (lat: number, lng: number, silent?: boolean) => {
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          markerRef.current = L.marker([lat, lng], { draggable: true })
            .addTo(map)
            .on("dragend", (ev) => {
              const p = ev.target.getLatLng();
              onMarkerChangeRef.current(p.lat, p.lng);
            });
        }
        if (!silent) onMarkerChangeRef.current(lat, lng);
      };

      map.on("click", (e) => {
        placeMarker(e.latlng.lat, e.latlng.lng);
      });

      if (hasStart) {
        placeMarker(start.lat!, start.lng!, true);
      }

      setMapReady(true);
      setTimeout(() => map.invalidateSize(), 200);
    })();

    return () => {
      cancelled = true;
      setMapReady(false);
      markerRef.current = null;
      mapRef.current = null;
      leafletRef.current = null;
      mapHolder.current?.remove();
      mapHolder.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!mapReady || !map || !L) return;

    if (
      markerLat == null ||
      markerLng == null ||
      !Number.isFinite(markerLat) ||
      !Number.isFinite(markerLng)
    ) {
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
        markerRef.current = null;
      }
      return;
    }

    if (markerRef.current) {
      markerRef.current.setLatLng([markerLat, markerLng]);
      return;
    }

    markerRef.current = L.marker([markerLat, markerLng], { draggable: true })
      .addTo(map)
      .on("dragend", (ev) => {
        const p = ev.target.getLatLng();
        onMarkerChangeRef.current(p.lat, p.lng);
      });
  }, [mapReady, markerLat, markerLng]);

  const applyPositionToMap = useCallback((lat: number, lng: number, accuracyM?: number) => {
    const map = mapRef.current;
    if (map) {
      map.setView([lat, lng], Math.min(16, accuracyM != null && accuracyM < 80 ? 17 : 16));
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        const L = leafletRef.current;
        if (L) {
          markerRef.current = L.marker([lat, lng], { draggable: true })
            .addTo(map)
            .on("dragend", (ev) => {
              const p = ev.target.getLatLng();
              onMarkerChangeRef.current(p.lat, p.lng);
            });
        }
      }
      requestAnimationFrame(() => {
        map.invalidateSize();
        map.panTo([lat, lng], { animate: false });
      });
    }
    onMarkerChangeRef.current(lat, lng);
    if (accuracyM != null && Number.isFinite(accuracyM) && accuracyM > 200) {
      setGeoHint(
        `Approximate location (±${Math.round(accuracyM)} m). Use the map pin if this is not where you are.`
      );
    } else {
      setGeoHint(null);
    }
  }, []);

  const useMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoHint("Location is not supported in this browser.");
      return;
    }
    if (typeof window !== "undefined" && !window.isSecureContext) {
      const host = window.location.hostname;
      if (host !== "localhost" && host !== "127.0.0.1") {
        setGeoHint(
          "Precise location needs HTTPS (or localhost). Open the site over https:// or drop a pin on the map."
        );
        return;
      }
    }

    const geoErrorMessage = (code: number) => {
      if (code === 1) return "Location access was blocked. Allow location for this site in the browser address bar, or drop a pin on the map.";
      if (code === 2) return "Your device could not determine position. Try again near a window, or drop a pin on the map.";
      if (code === 3) return "Location request timed out. Try again, or drop a pin on the map.";
      return "Could not read your location. Drop a pin on the map instead.";
    };

    const tryGet = (highAccuracy: boolean, timeoutMs: number) =>
      new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: highAccuracy,
          maximumAge: 0,
          timeout: timeoutMs,
        });
      });

    setGeoHint("Finding your location…");

    void (async () => {
      try {
        let pos: GeolocationPosition;
        try {
          pos = await tryGet(true, 15000);
        } catch (firstErr) {
          const code = (firstErr as GeolocationPositionError)?.code;
          if (code === 3 || code === 2) {
            pos = await tryGet(false, 25000);
          } else {
            throw firstErr;
          }
        }
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
          setGeoHint("Invalid coordinates from the browser. Drop a pin on the map.");
          return;
        }
        applyPositionToMap(lat, lng, pos.coords.accuracy ?? undefined);
      } catch (err) {
        const code = (err as GeolocationPositionError)?.code ?? 0;
        setGeoHint(geoErrorMessage(code));
      }
    })();
  }, [applyPositionToMap]);

  const applyGeocode = useCallback(async () => {
    if (markerLat == null || markerLng == null || !onSuggestAddress) return;
    setGeocodeBusy(true);
    setGeoHint(null);
    try {
      const res = await fetch(
        `/api/v1/geocode/reverse?lat=${encodeURIComponent(String(markerLat))}&lng=${encodeURIComponent(String(markerLng))}`
      );
      const json = await res.json();
      if (!json.success || !json.data) {
        setGeoHint(json.message || "Could not resolve address for this pin.");
        return;
      }
      const d = json.data as {
        addressLine1: string;
        city: string;
        postalCode?: string;
        state?: string;
        country?: string;
      };
      onSuggestAddress(d);
      setGeoHint("Address fields were updated from the map pin.");
    } catch {
      setGeoHint("Could not resolve address for this pin.");
    } finally {
      setGeocodeBusy(false);
    }
  }, [markerLat, markerLng, onSuggestAddress]);

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium text-dark">Pin on map</p>
        <button
          type="button"
          onClick={useMyLocation}
          className="inline-flex items-center gap-1.5 rounded-md border border-gray-3 bg-white px-3 py-1.5 text-xs font-medium text-dark/90 hover:border-blue hover:text-blue transition-colors"
        >
          <Navigation className="h-3.5 w-3.5" aria-hidden />
          Use my location
        </button>
        {onSuggestAddress && markerLat != null && markerLng != null && (
          <button
            type="button"
            onClick={() => void applyGeocode()}
            disabled={geocodeBusy}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-3 bg-white px-3 py-1.5 text-xs font-medium text-dark/90 hover:border-blue hover:text-blue transition-colors disabled:opacity-50"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {geocodeBusy ? "Looking up…" : "Fill address from pin"}
          </button>
        )}
        {onClear && markerLat != null && markerLng != null && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-dark-4 hover:text-red transition-colors"
          >
            Clear pin
          </button>
        )}
      </div>
      <p className="text-xs text-dark-4 leading-relaxed">
        Click the map to set your delivery location. Drag the marker to adjust. OpenStreetMap
        contributors.
      </p>
      {geoHint && <p className="text-xs text-dark-2">{geoHint}</p>}
      <div
        ref={containerRef}
        className="z-0 h-[min(280px,45vh)] w-full overflow-hidden rounded-lg border border-gray-3 bg-gray-1"
        role="application"
        aria-label="Map to choose address location"
      />
      {markerLat != null && markerLng != null && (
        <p className="text-xs text-dark-4 font-mono">
          {markerLat.toFixed(6)}, {markerLng.toFixed(6)}
        </p>
      )}
    </div>
  );
}
