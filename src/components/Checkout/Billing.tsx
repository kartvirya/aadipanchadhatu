"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import AddressMapPicker from "@/components/Common/AddressMapPicker";

const COUNTRY_OPTIONS = ["Nepal", "India", "Australia", "America", "England"] as const;

type SavedAddress = {
  type: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  isDefault: boolean;
  latitude?: number | null;
  longitude?: number | null;
};

type ProfilePayload = {
  email: string;
  fullName: string | null;
  phone: string | null;
};

function splitFullName(fullName: string | null | undefined): { first: string; last: string } {
  const s = (fullName || "").trim();
  if (!s) return { first: "", last: "" };
  const parts = s.split(/\s+/);
  if (parts.length === 1) return { first: parts[0], last: "" };
  return { first: parts[0]!, last: parts.slice(1).join(" ") };
}

function pickPreferredAddress(addresses: SavedAddress[]): SavedAddress | null {
  if (!addresses?.length) return null;
  const score = (a: SavedAddress) => {
    if (a.type === "shipping" && a.isDefault) return 0;
    if (a.type === "shipping") return 1;
    if (a.type === "billing" && a.isDefault) return 2;
    if (a.type === "billing") return 3;
    return 4;
  };
  return [...addresses].sort((a, b) => score(a) - score(b))[0] ?? null;
}

function normalizeCountry(country: string | undefined): string {
  if (!country) return "Nepal";
  const c = country.trim();
  if (COUNTRY_OPTIONS.includes(c as (typeof COUNTRY_OPTIONS)[number])) return c;
  return "Nepal";
}

type BillingProps = {
  /** Fired when the delivery map pin changes (or is cleared) so checkout can apply local free-delivery rules. */
  onDeliveryCoordinatesChange?: (coords: { latitude: number; longitude: number } | null) => void;
};

const Billing = ({ onDeliveryCoordinatesChange }: BillingProps) => {
  const { data: session, status } = useSession();
  const [hydrated, setHydrated] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("Nepal");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [mapLat, setMapLat] = useState<number | null>(null);
  const [mapLng, setMapLng] = useState<number | null>(null);

  useEffect(() => {
    if (!onDeliveryCoordinatesChange) return;
    if (
      mapLat != null &&
      mapLng != null &&
      Number.isFinite(mapLat) &&
      Number.isFinite(mapLng)
    ) {
      onDeliveryCoordinatesChange({ latitude: mapLat, longitude: mapLng });
    } else {
      onDeliveryCoordinatesChange(null);
    }
  }, [mapLat, mapLng, onDeliveryCoordinatesChange]);

  const userId = session?.user?.id;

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
      if (s.country?.trim()) setCountry(normalizeCountry(s.country));
    },
    []
  );

  useEffect(() => {
    if (status !== "authenticated" || !userId) {
      if (status === "unauthenticated") setHydrated(true);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const [pRes, aRes] = await Promise.all([
          fetch("/api/v1/user/profile", { credentials: "include" }),
          fetch("/api/v1/user/addresses", { credentials: "include" }),
        ]);

        if (cancelled || !pRes.ok) {
          if (!cancelled) setHydrated(true);
          return;
        }

        const pJson = (await pRes.json()) as { success?: boolean; data?: ProfilePayload };
        const profile = pJson.data;
        if (!profile) {
          setHydrated(true);
          return;
        }

        let addresses: SavedAddress[] = [];
        if (aRes.ok) {
          const aJson = (await aRes.json()) as { success?: boolean; data?: SavedAddress[] };
          addresses = Array.isArray(aJson.data) ? aJson.data : [];
        }

        const addr = pickPreferredAddress(addresses);
        const nameSource = addr?.fullName || profile.fullName || session.user?.name || "";
        const { first, last } = splitFullName(nameSource);

        setFirstName(first);
        setLastName(last);
        setEmail(profile.email || session.user?.email || "");
        setPhone((addr?.phone || profile.phone || "").trim());
        setAddressLine1(addr?.addressLine1 || "");
        setAddressLine2(addr?.addressLine2 || "");
        setCity(addr?.city || "");
        setPostalCode(addr?.postalCode || "");
        setCountry(normalizeCountry(addr?.country));
        if (
          addr?.latitude != null &&
          addr?.longitude != null &&
          Number.isFinite(addr.latitude) &&
          Number.isFinite(addr.longitude)
        ) {
          setMapLat(addr.latitude);
          setMapLng(addr.longitude);
        } else {
          setMapLat(null);
          setMapLng(null);
        }
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, userId, session?.user?.email, session?.user?.name]);

  const showLoading = status === "loading" || (status === "authenticated" && !hydrated);

  const extraCountryOption = useMemo(() => {
    const raw = country.trim();
    if (!raw || COUNTRY_OPTIONS.includes(raw as (typeof COUNTRY_OPTIONS)[number])) {
      return null;
    }
    return raw;
  }, [country]);

  return (
    <div className="mt-9">
      <h2 className="font-medium text-dark text-xl sm:text-2xl mb-5.5">
        Billing details
      </h2>

      <div className="bg-white shadow-1 rounded-[10px] p-4 sm:p-8.5 relative">
        {showLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-[10px] bg-white/70 text-sm text-dark-4">
            Loading your details…
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-5 sm:gap-8 mb-5">
          <div className="w-full">
            <label htmlFor="firstName" className="block mb-2.5">
              First Name <span className="text-red">*</span>
            </label>

            <input
              type="text"
              name="firstName"
              id="firstName"
              placeholder="John"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
            />
          </div>

          <div className="w-full">
            <label htmlFor="lastName" className="block mb-2.5">
              Last Name <span className="text-red">*</span>
            </label>

            <input
              type="text"
              name="lastName"
              id="lastName"
              placeholder="Doe"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
            />
          </div>
        </div>

        <div className="mb-5">
          <label htmlFor="countryName" className="block mb-2.5">
            Country/ Region <span className="text-red">*</span>
          </label>

          <div className="relative">
            <select
              name="country"
              id="countryName"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-gray-1 rounded-md border border-gray-3 text-dark-4 py-3 pl-5 pr-9 duration-200 appearance-none outline-none focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
            >
              <option value="" disabled>
                Select Country
              </option>
              {extraCountryOption && (
                <option value={extraCountryOption}>{extraCountryOption}</option>
              )}
              {COUNTRY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-4">
              <svg
                className="fill-current"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.41469 5.03569L2.41467 5.03571L2.41749 5.03846L7.76749 10.2635L8.0015 10.492L8.23442 10.2623L13.5844 4.98735L13.5844 4.98735L13.5861 4.98569C13.6809 4.89086 13.8199 4.89087 13.9147 4.98569C14.0092 5.08024 14.0095 5.21864 13.9155 5.31345C13.9152 5.31373 13.915 5.31401 13.9147 5.31429L8.16676 10.9622L8.16676 10.9622L8.16469 10.9643C8.06838 11.0606 8.02352 11.0667 8.00039 11.0667C7.94147 11.0667 7.89042 11.0522 7.82064 10.9991L2.08526 5.36345C1.99127 5.26865 1.99154 5.13024 2.08609 5.03569C2.18092 4.94086 2.31986 4.94086 2.41469 5.03569Z"
                  fill=""
                  stroke=""
                  strokeWidth="0.666667"
                />
              </svg>
            </span>
          </div>
        </div>

        <div className="mb-5">
          <label htmlFor="addressLine1" className="block mb-2.5">
            Street Address <span className="text-red">*</span>
          </label>

          <input
            type="text"
            name="addressLine1"
            id="addressLine1"
            placeholder="House number and street name"
            required
            value={addressLine1}
            onChange={(e) => setAddressLine1(e.target.value)}
            className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
          />

          <div className="mt-5">
            <input
              type="text"
              name="addressLine2"
              id="addressLine2"
              placeholder="Apartment, suite, unit, etc. (optional)"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value)}
              className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
            />
          </div>
        </div>

        <div className="mb-5">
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
        </div>

        <div className="flex flex-col sm:flex-row gap-5 mb-5">
          <div className="w-full">
            <label htmlFor="city" className="block mb-2.5">
              Town/ City <span className="text-red">*</span>
            </label>

            <input
              type="text"
              name="city"
              id="city"
              required
              placeholder="Kathmandu"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
            />
          </div>

          <div className="w-full">
            <label htmlFor="postalCode" className="block mb-2.5">
              Postal Code <span className="text-red">*</span>
            </label>

            <input
              type="text"
              name="postalCode"
              id="postalCode"
              required
              placeholder="44600"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
            />
          </div>
        </div>

        <div className="mb-5">
          <label htmlFor="phone" className="block mb-2.5">
            Phone <span className="text-red">*</span>
          </label>

          <input
            type="tel"
            name="phone"
            id="phone"
            required
            placeholder="Enter phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
          />
        </div>

        <div className="mb-5.5">
          <label htmlFor="email" className="block mb-2.5">
            Email Address <span className="text-red">*</span>
          </label>

          <input
            type="email"
            name="email"
            id="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
          />
          <input type="hidden" name="latitude" value={mapLat ?? ""} readOnly aria-hidden />
          <input type="hidden" name="longitude" value={mapLng ?? ""} readOnly aria-hidden />
        </div>

        {status === "unauthenticated" && (
          <div>
            <label
              htmlFor="checkboxLabelTwo"
              className="text-dark flex cursor-pointer select-none items-center"
            >
              <div className="relative">
                <input type="checkbox" id="checkboxLabelTwo" className="sr-only" />
                <div className="mr-2 flex h-4 w-4 items-center justify-center rounded border border-gray-4">
                  <span className="opacity-0">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect
                        x="4"
                        y="4.00006"
                        width="16"
                        height="16"
                        rx="4"
                        fill="#3C50E0"
                      />
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M16.3103 9.25104C16.471 9.41178 16.5612 9.62978 16.5612 9.85707C16.5612 10.0844 16.471 10.3024 16.3103 10.4631L12.0243 14.7491C11.8635 14.9098 11.6455 15.0001 11.4182 15.0001C11.191 15.0001 10.973 14.9098 10.8122 14.7491L8.24062 12.1775C8.08448 12.0158 7.99808 11.7993 8.00003 11.5745C8.00199 11.3498 8.09214 11.1348 8.25107 10.9759C8.41 10.8169 8.62499 10.7268 8.84975 10.7248C9.0745 10.7229 9.29103 10.8093 9.4527 10.9654L11.4182 12.931L15.0982 9.25104C15.2589 9.09034 15.4769 9.00006 15.7042 9.00006C15.9315 9.00006 16.1495 9.09034 16.3103 9.25104Z"
                        fill="white"
                      />
                    </svg>
                  </span>
                </div>
              </div>
              Create an Account
            </label>
          </div>
        )}
      </div>
    </div>
  );
};

export default Billing;
