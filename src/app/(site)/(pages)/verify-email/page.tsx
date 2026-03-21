"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import Link from "next/link";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setErr("Missing verification token.");
      return;
    }
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setMsg(
            data.data?.message || data.message || "Email verified."
          );
        } else {
          setErr(data.message || "Verification failed.");
        }
      })
      .catch(() => setErr("Something went wrong."));
  }, [token]);

  return (
    <section className="py-24 px-4 max-w-lg mx-auto text-center">
      <h1 className="text-2xl font-semibold text-dark mb-4">Email verification</h1>
      {msg && <p className="text-green-600 mb-4">{msg}</p>}
      {err && <p className="text-red-600 mb-4">{err}</p>}
      <Link href="/signin" className="text-blue font-medium">
        Go to sign in
      </Link>
    </section>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p className="py-24 text-center">Loading…</p>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
