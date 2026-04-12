"use client";

import React, { useCallback, useEffect, useState } from "react";
import AddressMapPicker from "@/components/Common/AddressMapPicker";

interface Address {
  id: string;
  type: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state?: string | null;
  postalCode: string;
  country: string;
  isDefault: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

interface AddressModalProps {
  isOpen: boolean;
  closeModal: () => void;
  onSaved?: () => void;
  editAddress?: Address | null;
}

export default function AddressModal({
  isOpen,
  closeModal,
  onSaved,
  editAddress,
}: AddressModalProps) {
  const [type, setType] = useState<"shipping" | "billing">("shipping");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Nepal");
  const [isDefault, setIsDefault] = useState(false);
  const [mapLat, setMapLat] = useState<number | null>(null);
  const [mapLng, setMapLng] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const applyMapSuggest = useCallback(
    (s: {
      addressLine1: string;
      city: string;
      postalCode?: string;
      state?: string;
      country?: string;
    }) => {
      if (s.addressLine1?.trim()) setAddressLine1(s.addressLine1.trim());
      if (s.city?.trim()) setCity(s.city.trim());
      if (s.postalCode?.trim()) setPostalCode(s.postalCode.trim());
      if (s.state?.trim()) setState(s.state.trim());
      if (s.country?.trim()) setCountry(s.country.trim());
    },
    []
  );

  useEffect(() => {
    if (editAddress) {
      setType(editAddress.type as "shipping" | "billing");
      setFullName(editAddress.fullName);
      setPhone(editAddress.phone);
      setAddressLine1(editAddress.addressLine1);
      setAddressLine2(editAddress.addressLine2 || "");
      setCity(editAddress.city);
      setState(editAddress.state || "");
      setPostalCode(editAddress.postalCode);
      setCountry(editAddress.country);
      setIsDefault(editAddress.isDefault);
      if (
        editAddress.latitude != null &&
        editAddress.longitude != null &&
        Number.isFinite(editAddress.latitude) &&
        Number.isFinite(editAddress.longitude)
      ) {
        setMapLat(editAddress.latitude);
        setMapLng(editAddress.longitude);
      } else {
        setMapLat(null);
        setMapLng(null);
      }
    } else {
      setType("shipping");
      setFullName("");
      setPhone("");
      setAddressLine1("");
      setAddressLine2("");
      setCity("");
      setState("");
      setPostalCode("");
      setCountry("Nepal");
      setIsDefault(false);
      setMapLat(null);
      setMapLng(null);
    }
    setError("");
  }, [editAddress, isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!(event.target as Element).closest(".modal-content")) closeModal();
    }
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, closeModal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const basePayload = {
      type,
      fullName,
      phone,
      addressLine1,
      addressLine2: addressLine2 || undefined,
      city,
      state: state || undefined,
      postalCode,
      country,
      isDefault,
    };
    const hasPin =
      mapLat != null && mapLng != null && Number.isFinite(mapLat) && Number.isFinite(mapLng);
    const body = editAddress
      ? {
          ...basePayload,
          latitude: hasPin ? mapLat : null,
          longitude: hasPin ? mapLng : null,
        }
      : {
          ...basePayload,
          ...(hasPin ? { latitude: mapLat, longitude: mapLng } : {}),
        };
    try {
      const url = editAddress
        ? `/api/v1/user/addresses/${editAddress.id}`
        : "/api/v1/user/addresses";
      const method = editAddress ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onSaved?.();
        closeModal();
      } else {
        setError(data.message || "Failed to save address");
      }
    } catch {
      setError("Failed to save address");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed top-0 left-0 overflow-y-auto w-full h-screen sm:py-20 bg-dark/70 sm:px-8 px-4 py-5 z-[99999]">
      <div className="flex items-center justify-center min-h-full">
        <div className="w-full max-w-[640px] rounded-xl shadow-3 bg-white p-7.5 relative modal-content">
          <button
            onClick={closeModal}
            aria-label="Close modal"
            className="absolute top-3 right-3 flex items-center justify-center w-10 h-10 rounded-full bg-gray-2 hover:bg-gray-3"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <h3 className="font-medium text-xl text-dark mb-4">
            {editAddress ? "Edit Address" : "Add Address"}
          </h3>

          {error && (
            <div className="mb-4 p-3 rounded-md bg-red-50 text-red-800 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block mb-1.5 text-sm font-medium">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as "shipping" | "billing")}
                  className="w-full rounded-md border border-gray-3 py-2.5 px-4"
                  disabled={!!editAddress}
                >
                  <option value="shipping">Shipping</option>
                  <option value="billing">Billing</option>
                </select>
              </div>

              <div>
                <label className="block mb-1.5 text-sm font-medium">Full Name *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full rounded-md border border-gray-3 py-2.5 px-4"
                />
              </div>

              <div>
                <label className="block mb-1.5 text-sm font-medium">Phone *</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full rounded-md border border-gray-3 py-2.5 px-4"
                />
              </div>

              <div>
                <label className="block mb-1.5 text-sm font-medium">Address Line 1 *</label>
                <input
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  required
                  className="w-full rounded-md border border-gray-3 py-2.5 px-4"
                />
              </div>

              <div>
                <label className="block mb-1.5 text-sm font-medium">Address Line 2</label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  className="w-full rounded-md border border-gray-3 py-2.5 px-4"
                />
              </div>

              <AddressMapPicker
                markerLat={mapLat}
                markerLng={mapLng}
                onMarkerChange={(lat, lng) => {
                  setMapLat(lat);
                  setMapLng(lng);
                }}
                onClear={() => {
                  setMapLat(null);
                  setMapLng(null);
                }}
                onSuggestAddress={applyMapSuggest}
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1.5 text-sm font-medium">City *</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full rounded-md border border-gray-3 py-2.5 px-4"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-sm font-medium">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full rounded-md border border-gray-3 py-2.5 px-4"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1.5 text-sm font-medium">Postal Code *</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    required
                    className="w-full rounded-md border border-gray-3 py-2.5 px-4"
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-sm font-medium">Country *</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                    className="w-full rounded-md border border-gray-3 py-2.5 px-4"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm">Set as default {type} address</span>
              </label>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex font-medium text-white bg-blue py-2.5 px-6 rounded-md hover:bg-blue-dark disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex font-medium text-dark bg-gray-2 py-2.5 px-6 rounded-md hover:bg-gray-3"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
