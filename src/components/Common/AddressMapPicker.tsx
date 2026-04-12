"use client";

import { MapPin, Navigation } from "lucide-react";
import { useCallback, useRef, useState } from "react";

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

export default function AddressMapPicker({
  markerLat,
  markerLng,
  onMarkerChange,
  onClear,
  onSuggestAddress,
  className = "",
}: AddressMapPickerProps) {
  const onMarkerChangeRef = useRef(onMarkerChange);
  onMarkerChangeRef.current = onMarkerChange;
  const onSuggestAddressRef = useRef(onSuggestAddress);
  onSuggestAddressRef.current = onSuggestAddress;

  const [busy, setBusy] = useState(false);
  const [geoHint, setGeoHint] = useState<string | null>(null);

  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    const suggest = onSuggestAddressRef.current;
    if (!suggest) return;
    try {
      const res = await fetch(
        `/api/v1/geocode/reverse?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}`
      );
      const json = await res.json();
      if (!json.success || !json.data) {
        setGeoHint(
          (json.message as string) ||
            "Could not look up a street address for this position. Coordinates were still saved."
        );
        return;
      }
      suggest(json.data as Parameters<typeof suggest>[0]);
      setGeoHint("Address fields were filled from your location.");
    } catch {
      setGeoHint("Could not look up address. Coordinates were still saved.");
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
          "Precise location needs HTTPS (or localhost). Open the site over https:// and try again."
        );
        return;
      }
    }

    const geoErrorMessage = (code: number) => {
      if (code === 1) {
        return "Location access was blocked. Allow location for this site in the browser address bar.";
      }
      if (code === 2) {
        return "Your device could not determine position. Try again near a window.";
      }
      if (code === 3) {
        return "Location request timed out. Try again.";
      }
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

    setBusy(true);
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
        onMarkerChangeRef.current(lat, lng);

        const acc = pos.coords.accuracy;
        if (acc != null && Number.isFinite(acc) && acc > 200) {
          setGeoHint(
            `Approximate position (±${Math.round(acc)} m). Looking up address…`
          );
        } else {
          setGeoHint("Looking up address…");
        }

        await reverseGeocode(lat, lng);
      } catch (err) {
        const code = (err as GeolocationPositionError)?.code ?? 0;
        setGeoHint(geoErrorMessage(code));
      } finally {
        setBusy(false);
      }
    })();
  }, [reverseGeocode]);

  const refillAddressOnly = useCallback(async () => {
    if (markerLat == null || markerLng == null || !onSuggestAddress) return;
    setBusy(true);
    setGeoHint(null);
    try {
      await reverseGeocode(markerLat, markerLng);
    } finally {
      setBusy(false);
    }
  }, [markerLat, markerLng, onSuggestAddress, reverseGeocode]);

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium text-dark">Delivery location</p>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-md border border-gray-3 bg-white px-3 py-1.5 text-xs font-medium text-dark/90 hover:border-blue hover:text-blue transition-colors disabled:opacity-50"
        >
          <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {busy ? "Working…" : "Use my location"}
        </button>
        {onSuggestAddress && hasValidMarker(markerLat, markerLng) && (
          <button
            type="button"
            onClick={() => void refillAddressOnly()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-3 bg-white px-3 py-1.5 text-xs font-medium text-dark/90 hover:border-blue hover:text-blue transition-colors disabled:opacity-50"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            Fill address again
          </button>
        )}
        {onClear && hasValidMarker(markerLat, markerLng) && (
          <button
            type="button"
            onClick={onClear}
            disabled={busy}
            className="text-xs font-medium text-dark-4 hover:text-red transition-colors disabled:opacity-50"
          >
            Clear location
          </button>
        )}
      </div>
      <p className="text-xs text-dark-4 leading-relaxed">
        Uses your device GPS (no map fees). We save coordinates for delivery and, when possible,
        fill street, city, and postal code from your position.
      </p>
      {geoHint && <p className="text-xs text-dark-2">{geoHint}</p>}
      {hasValidMarker(markerLat, markerLng) && (
        <p className="text-xs text-dark-4 font-mono">
          {markerLat!.toFixed(6)}, {markerLng!.toFixed(6)}
        </p>
      )}
    </div>
  );
}
