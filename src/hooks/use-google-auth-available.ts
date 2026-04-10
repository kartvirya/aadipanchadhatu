"use client";

import { useEffect, useState } from "react";

/** `null` while loading; `true` if NextAuth registered the Google provider */
export function useGoogleAuthAvailable(): boolean | null {
  const [ready, setReady] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/providers")
      .then((r) => r.json())
      .then((data: Record<string, unknown>) => {
        if (!cancelled) {
          setReady(Object.prototype.hasOwnProperty.call(data, "google"));
        }
      })
      .catch(() => {
        if (!cancelled) setReady(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return ready;
}
