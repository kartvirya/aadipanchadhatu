"use client";

import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import Link from "next/link";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (!token) {
      setErr("Invalid reset link.");
      return;
    }
    if (password.length < 8) {
      setErr("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setErr("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (data.success) {
        setMsg(data.message || "Password updated.");
      } else {
        setErr(data.message || "Reset failed.");
      }
    } catch {
      setErr("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-24 px-4 max-w-md mx-auto">
      <h1 className="text-2xl font-semibold text-dark mb-6 text-center">
        Reset password
      </h1>
      <form onSubmit={submit} className="space-y-4 bg-white shadow-1 rounded-lg p-6">
        <div>
          <label className="block text-sm text-dark mb-1">New password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-3 rounded-md px-3 py-2"
            required
            minLength={8}
          />
        </div>
        <div>
          <label className="block text-sm text-dark mb-1">Confirm password</label>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full border border-gray-3 rounded-md px-3 py-2"
            required
            minLength={8}
          />
        </div>
        {err && <p className="text-red-600 text-sm">{err}</p>}
        {msg && <p className="text-green-600 text-sm">{msg}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue text-white py-3 rounded-md font-medium disabled:opacity-50"
        >
          {loading ? "Saving…" : "Update password"}
        </button>
      </form>
      <p className="text-center mt-6">
        <Link href="/signin" className="text-blue text-sm">
          Back to sign in
        </Link>
      </p>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="py-24 text-center">Loading…</p>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
