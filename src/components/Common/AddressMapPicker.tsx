"use client";

import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import { MapPin, Navigation } from "lucide-react";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SB_VISION_HQ } from "@/lib/site-location";

const DEFAULT_CENTER = { lat: SB_VISION_HQ.lat, lng: SB_VISION_HQ.lng };
const DEFAULT_ZOOM = SB_VISION_HQ.zoom;

const MAP_SCRIPT_ID = "sbvision-address-map";

const mapContainerStyle: CSSProperties = {
  width: "100%",
  height: "100%",
};

export type AddressMapPickerProps = {
  markerLat: number | null;
  markerLng: number | null;
  onMarkerChange: (lat: number, lng: number) => void;
  onClear?: () => void;
  onSuggestAddress?: (suggestion: {
    addressLine1: string;
    city: string;
    postalCode?: string;
    state?: string;
    country?: string;
  }) => void;
  className?: string;
};

function hasValidMarker(lat: number | null, lng: number | null) {
  return (
    lat != null &&
    lng != null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)
  );
}

export default function AddressMapPicker(props: AddressMapPickerProps) {
  const apiKey =
    typeof process !== "undefined"
      ? (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "").trim()
      : "";

  if (!apiKey) {
    return <AddressMapPickerMissingKey {...props} />;
  }

  return <AddressMapPickerGoogle {...props} apiKey={apiKey} />;
}

function AddressMapPickerMissingKey({
  markerLat,
  markerLng,
  onMarkerChange,
  onClear,
  onSuggestAddress,
  className = "",
}: AddressMapPickerProps) {
  const onMarkerChangeRef = useRef(onMarkerChange);
  onMarkerChangeRef.current = onMarkerChange;
  const [geocodeBusy, setGeocodeBusy] = useState(false);
  const [geoHint, setGeoHint] = useState<string | null>(null);

  const applyPositionToMap = useCallback((lat: number, lng: number, accuracyM?: number) => {
    onMarkerChangeRef.current(lat, lng);
    if (accuracyM != null && Number.isFinite(accuracyM) && accuracyM > 200) {
      setGeoHint(
        `Approximate location (±${Math.round(accuracyM)} m). Add a Google Maps API key to fine-tune on the map.`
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
          "Precise location needs HTTPS (or localhost). Open the site over https:// or configure the map API key."
        );
        return;
      }
    }

    const geoErrorMessage = (code: number) => {
      if (code === 1) return "Location access was blocked. Allow location for this site in the browser address bar.";
      if (code === 2) return "Your device could not determine position. Try again near a window.";
      if (code === 3) return "Location request timed out. Try again.";
      return "Could not read your location.";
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
          setGeoHint("Invalid coordinates from the browser.");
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
      setGeoHint("Address fields were updated from your coordinates.");
    } catch {
      setGeoHint("Could not resolve address for this pin.");
    } finally {
      setGeocodeBusy(false);
    }
  }, [markerLat, markerLng, onSuggestAddress]);

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium text-dark">Delivery location</p>
        <button
          type="button"
          onClick={useMyLocation}
          className="inline-flex items-center gap-1.5 rounded-md border border-gray-3 bg-white px-3 py-1.5 text-xs font-medium text-dark/90 hover:border-blue hover:text-blue transition-colors"
        >
          <Navigation className="h-3.5 w-3.5" aria-hidden />
          Use my location
        </button>
        {onSuggestAddress && hasValidMarker(markerLat, markerLng) && (
          <button
            type="button"
            onClick={() => void applyGeocode()}
            disabled={geocodeBusy}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-3 bg-white px-3 py-1.5 text-xs font-medium text-dark/90 hover:border-blue hover:text-blue transition-colors disabled:opacity-50"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {geocodeBusy ? "Looking up…" : "Fill address from coordinates"}
          </button>
        )}
        {onClear && hasValidMarker(markerLat, markerLng) && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-dark-4 hover:text-red transition-colors"
          >
            Clear pin
          </button>
        )}
      </div>
      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 leading-relaxed">
        Add{" "}
        <code className="rounded bg-white px-1 py-0.5 text-[11px] font-mono">
          NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
        </code>{" "}
        (Maps JavaScript API enabled in Google Cloud) to show the interactive map on checkout.
      </p>
      <p className="text-xs text-dark-4 leading-relaxed">
        Until then you can use <strong>Use my location</strong> to set latitude and longitude for delivery.
      </p>
      {geoHint && <p className="text-xs text-dark-2">{geoHint}</p>}
      <div
        className="z-0 flex h-[min(280px,45vh)] w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-3 bg-gray-1 px-4 text-center text-sm text-dark-4"
        role="status"
        aria-label="Map unavailable until API key is configured"
      >
        Map preview unavailable
      </div>
      {hasValidMarker(markerLat, markerLng) && (
        <p className="text-xs text-dark-4 font-mono">
          {markerLat!.toFixed(6)}, {markerLng!.toFixed(6)}
        </p>
      )}
    </div>
  );
}

function AddressMapPickerGoogle({
  apiKey,
  markerLat,
  markerLng,
  onMarkerChange,
  onClear,
  onSuggestAddress,
  className = "",
}: AddressMapPickerProps & { apiKey: string }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: MAP_SCRIPT_ID,
    googleMapsApiKey: apiKey,
    version: "weekly",
  });

  const mapRef = useRef<google.maps.Map | null>(null);
  const onMarkerChangeRef = useRef(onMarkerChange);
  onMarkerChangeRef.current = onMarkerChange;

  const [geocodeBusy, setGeocodeBusy] = useState(false);
  const [geoHint, setGeoHint] = useState<string | null>(null);

  const displayCenter: google.maps.LatLngLiteral = hasValidMarker(markerLat, markerLng)
    ? { lat: markerLat!, lng: markerLng! }
    : DEFAULT_CENTER;

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (hasValidMarker(markerLat, markerLng)) {
      map.panTo({ lat: markerLat!, lng: markerLng! });
      map.setZoom(16);
    } else {
      map.panTo(DEFAULT_CENTER);
      map.setZoom(DEFAULT_ZOOM);
    }
  }, [markerLat, markerLng]);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    const start = hasValidMarker(markerLat, markerLng)
      ? { lat: markerLat!, lng: markerLng! }
      : DEFAULT_CENTER;
    map.panTo(start);
    map.setZoom(hasValidMarker(markerLat, markerLng) ? 16 : DEFAULT_ZOOM);
    requestAnimationFrame(() => google.maps.event.trigger(map, "resize"));
  }, [markerLat, markerLng]);

  const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return;
    onMarkerChangeRef.current(e.latLng.lat(), e.latLng.lng());
  }, []);

  const handleMarkerDragEnd = useCallback((e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return;
    onMarkerChangeRef.current(e.latLng.lat(), e.latLng.lng());
  }, []);

  const applyPositionToMap = useCallback((lat: number, lng: number, accuracyM?: number) => {
    const map = mapRef.current;
    if (map) {
      const pos = { lat, lng };
      map.panTo(pos);
      map.setZoom(Math.min(16, accuracyM != null && accuracyM < 80 ? 17 : 16));
      requestAnimationFrame(() => google.maps.event.trigger(map, "resize"));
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
        {onSuggestAddress && hasValidMarker(markerLat, markerLng) && (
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
        {onClear && hasValidMarker(markerLat, markerLng) && (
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
        Click the map to set your delivery location. Drag the marker to adjust. Map data © Google.
      </p>
      {geoHint && <p className="text-xs text-dark-2">{geoHint}</p>}
      {loadError && (
        <p className="text-xs text-red-600">
          Could not load Google Maps. Check that the Maps JavaScript API is enabled for this key and
          billing is active.
        </p>
      )}
      <div
        className="z-0 h-[min(280px,45vh)] w-full overflow-hidden rounded-lg border border-gray-3 bg-gray-1"
        role="application"
        aria-label="Map to choose address location"
      >
        {!isLoaded && !loadError && (
          <div className="flex h-full w-full items-center justify-center text-sm text-dark-4">
            Loading map…
          </div>
        )}
        {isLoaded && !loadError && (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={displayCenter}
            zoom={hasValidMarker(markerLat, markerLng) ? 16 : DEFAULT_ZOOM}
            onLoad={onMapLoad}
            onClick={handleMapClick}
            options={{
              streetViewControl: false,
              mapTypeControl: false,
              fullscreenControl: true,
            }}
          >
            {hasValidMarker(markerLat, markerLng) && (
              <Marker
                position={{ lat: markerLat!, lng: markerLng! }}
                draggable
                onDragEnd={handleMarkerDragEnd}
              />
            )}
          </GoogleMap>
        )}
      </div>
      {hasValidMarker(markerLat, markerLng) && (
        <p className="text-xs text-dark-4 font-mono">
          {markerLat!.toFixed(6)}, {markerLng!.toFixed(6)}
        </p>
      )}
    </div>
  );
}
