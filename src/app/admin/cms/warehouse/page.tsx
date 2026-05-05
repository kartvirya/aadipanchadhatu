"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Navigation, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  WAREHOUSE_LOCATION_SETTING_KEY,
  defaultWarehouseLocation,
  type WarehouseLocationRecord,
} from "@/lib/cms/warehouse-location";
import { googleMapsEmbedUrlFor, googleMapsViewUrlFor } from "@/lib/site-location";

function toRecord(v: Record<string, unknown> | undefined): WarehouseLocationRecord {
  if (!v) return defaultWarehouseLocation();
  const lat = Number(v.lat);
  const lng = Number(v.lng);
  const zoom = Number(v.zoom);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return defaultWarehouseLocation();
  return {
    lat,
    lng,
    zoom:
      Number.isFinite(zoom) && zoom >= 4 && zoom <= 20
        ? Math.round(zoom)
        : defaultWarehouseLocation().zoom,
    addressLine: typeof v.addressLine === "string" ? v.addressLine : undefined,
    locationNote: typeof v.locationNote === "string" ? v.locationNote : undefined,
  };
}

export default function WarehouseCmsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<WarehouseLocationRecord>(() => defaultWarehouseLocation());
  const [geoHint, setGeoHint] = useState<string | null>(null);
  const [busyGeo, setBusyGeo] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/cms/warehouse");
      const json = await res.json();
      if (json.success && json.data) {
        setForm(
          toRecord({
            lat: json.data.lat,
            lng: json.data.lng,
            zoom: json.data.zoom,
            addressLine: json.data.addressLine,
            locationNote: json.data.locationNote,
          })
        );
      }
    } catch {
      setForm(defaultWarehouseLocation());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const embedSrc = googleMapsEmbedUrlFor(form.lat, form.lng, form.zoom);

  const useMyLocation = useCallback(() => {
    setGeoHint(null);
    if (!navigator.geolocation) {
      setGeoHint("Location is not supported in this browser.");
      return;
    }
    if (typeof window !== "undefined" && !window.isSecureContext) {
      const host = window.location.hostname;
      if (host !== "localhost" && host !== "127.0.0.1") {
        setGeoHint(
          "Precise location needs HTTPS (or localhost). Use published coordinates or paste lat/lng from Google Maps instead."
        );
        return;
      }
    }

    const geoMsg = (code: number) => {
      if (code === 1) return "Location access was denied. Allow location for this site in the browser.";
      if (code === 2) return "Position unavailable. Try again or enter coordinates manually.";
      if (code === 3) return "Timed out. Try again or enter coordinates manually.";
      return "Could not read your location.";
    };

    setBusyGeo(true);
    setGeoHint("Finding your position…");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setForm((prev) => ({ ...prev, lat, lng }));
        setGeoHint("Coordinates updated from your device. Adjust zoom if needed, then save.");
        setBusyGeo(false);

        void (async () => {
          try {
            const rg = await fetch(
              `/api/v1/geocode/reverse?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}`
            );
            const j = await rg.json();
            if (j.success && j.data) {
              const line = [j.data.addressLine1, j.data.city].filter(Boolean).join(", ");
              if (line) setForm((p) => ({ ...p, addressLine: line }));
            }
          } catch {
            /* optional */
          }
        })();
      },
      (err) => {
        setGeoHint(geoMsg((err as GeolocationPositionError).code ?? 0));
        setBusyGeo(false);
      },
      { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 }
    );
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        settings: [
          {
            key: WAREHOUSE_LOCATION_SETTING_KEY,
            value: JSON.stringify({
              lat: form.lat,
              lng: form.lng,
              zoom: form.zoom,
              addressLine: form.addressLine?.trim() || undefined,
              locationNote: form.locationNote?.trim() || undefined,
            }),
            type: "json" as const,
            group: "business",
            isPublic: true,
          },
        ],
      };
      const res = await fetch("/api/v1/admin/cms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.message || "Failed to save warehouse location.");
        return;
      }
      await load();
    } catch {
      alert("Failed to save warehouse location.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/admin/cms">
            <ArrowLeft className="h-4 w-4 mr-2" aria-hidden />
            CMS
          </Link>
        </Button>
      </div>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Warehouse &amp; pickup location</h1>
        <p className="text-muted-foreground mt-1 max-w-2xl">
          Set latitude, longitude, and map zoom used for checkout distance rules (free shipping radius),
          the Contact page embed, and public API <code className="text-xs">GET /api/v1/cms/warehouse</code>.
          Use GPS for this device, tune numbers manually, or open Google Maps below to refine the pin.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coordinates &amp; text</CardTitle>
          <CardDescription>No interactive map SDK — preview updates from the iframe as you edit.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading current setting…</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" disabled={busyGeo} onClick={useMyLocation}>
                  <Navigation className="h-4 w-4 mr-2" aria-hidden />
                  {busyGeo ? "Locating…" : "Use this device location"}
                </Button>
                <Button type="button" variant="outline" size="sm" asChild>
                  <a
                    href={googleMapsViewUrlFor(form.lat, form.lng, form.zoom)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPin className="h-4 w-4 mr-2 inline" aria-hidden />
                    Open pin in Google Maps
                  </a>
                </Button>
              </div>
              {geoHint && <p className="text-xs text-muted-foreground">{geoHint}</p>}
              <p className="text-xs text-muted-foreground">
                Tip: In Google Maps, right-click → the first numbers are coordinates you can paste into the
                fields below (decimal degrees).
              </p>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="lat">Latitude</Label>
                  <Input
                    id="lat"
                    inputMode="decimal"
                    step="any"
                    value={form.lat}
                    onChange={(e) => setForm((p) => ({ ...p, lat: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label htmlFor="lng">Longitude</Label>
                  <Input
                    id="lng"
                    inputMode="decimal"
                    step="any"
                    value={form.lng}
                    onChange={(e) => setForm((p) => ({ ...p, lng: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label htmlFor="zoom">Map zoom</Label>
                  <Input
                    id="zoom"
                    type="number"
                    min={4}
                    max={20}
                    value={form.zoom}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        zoom: Math.min(20, Math.max(4, parseInt(e.target.value, 10) || p.zoom)),
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="addressLine">Displayed address line</Label>
                <Input
                  id="addressLine"
                  value={form.addressLine ?? ""}
                  placeholder="e.g. Kathmandu, Nepal"
                  onChange={(e) => setForm((p) => ({ ...p, addressLine: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="locationNote">Short note under “Store &amp; warehouse”</Label>
                <Textarea
                  id="locationNote"
                  rows={3}
                  value={form.locationNote ?? ""}
                  placeholder={defaultWarehouseLocation().locationNote}
                  onChange={(e) => setForm((p) => ({ ...p, locationNote: e.target.value }))}
                />
              </div>

              <Button onClick={() => void save()} disabled={saving}>
                <Save className="h-4 w-4 mr-2" aria-hidden />
                {saving ? "Saving…" : "Save to site settings"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview (Google Maps embed)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative w-full overflow-hidden rounded-lg border bg-muted aspect-[16/9] max-h-[min(420px,55vh)] min-h-[220px]">
            <iframe
              title="Warehouse location preview"
              src={embedSrc}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
