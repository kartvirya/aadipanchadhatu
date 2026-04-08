"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type CouponForm = {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  minimumAmount: string;
  maximumDiscount: string;
  usageLimit: string;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
};

function toLocalDateTimeInput(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
}

function toIso(value: string): string {
  return value ? new Date(value).toISOString() : "";
}

export default function AdminCouponEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = typeof params?.id === "string" ? params.id : "";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState<CouponForm>({
    code: "",
    discountType: "percentage",
    discountValue: "",
    minimumAmount: "",
    maximumDiscount: "",
    usageLimit: "",
    validFrom: "",
    validUntil: "",
    isActive: true,
  });

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const loadCoupon = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/v1/admin/coupons/${id}`, {
          cache: "no-store",
        });
        const data = await res.json();

        if (!res.ok || !data?.success || !data?.data) {
          throw new Error(data?.message || "Failed to load coupon");
        }

        const c = data.data;
        if (!cancelled) {
          setForm({
            code: c.code || "",
            discountType: c.discountType || "percentage",
            discountValue: String(c.discountValue ?? ""),
            minimumAmount:
              c.minimumAmount === null || c.minimumAmount === undefined
                ? ""
                : String(c.minimumAmount),
            maximumDiscount:
              c.maximumDiscount === null || c.maximumDiscount === undefined
                ? ""
                : String(c.maximumDiscount),
            usageLimit:
              c.usageLimit === null || c.usageLimit === undefined
                ? ""
                : String(c.usageLimit),
            validFrom: toLocalDateTimeInput(c.validFrom),
            validUntil: toLocalDateTimeInput(c.validUntil),
            isActive: Boolean(c.isActive),
          });
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || "Failed to load coupon");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadCoupon();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setSaving(true);
    setError("");
    setMessage("");
    try {
      const payload: any = {
        code: form.code.trim().toUpperCase(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        validFrom: toIso(form.validFrom),
        validUntil: toIso(form.validUntil),
        isActive: form.isActive,
      };
      if (form.minimumAmount) payload.minimumAmount = Number(form.minimumAmount);
      if (form.maximumDiscount) payload.maximumDiscount = Number(form.maximumDiscount);
      if (form.usageLimit) payload.usageLimit = Number(form.usageLimit);

      const res = await fetch(`/api/v1/admin/coupons/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to update coupon");
      }
      setMessage("Coupon updated successfully.");
    } catch (e: any) {
      setError(e?.message || "Failed to update coupon");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !confirm("Delete this coupon? This cannot be undone.")) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/admin/coupons/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to delete coupon");
      }
      router.push("/admin/coupons");
    } catch (e: any) {
      setError(e?.message || "Failed to delete coupon");
    } finally {
      setDeleting(false);
    }
  };

  if (!id) return <div className="text-sm text-red-600">Invalid coupon URL.</div>;
  if (loading) return <div>Loading coupon...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Edit Coupon</h1>
        <Link
          href="/admin/coupons"
          className="px-4 py-2 border rounded text-sm hover:bg-gray-50"
        >
          Back to coupons
        </Link>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-lg shadow p-4 space-y-4">
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-700">{message}</p>}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            className="border rounded px-3 py-2"
            placeholder="Coupon code"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            required
          />
          <select
            className="border rounded px-3 py-2"
            value={form.discountType}
            onChange={(e) =>
              setForm({ ...form, discountType: e.target.value as "percentage" | "fixed" })
            }
          >
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed</option>
          </select>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className="border rounded px-3 py-2"
            placeholder="Discount value"
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            required
          />
          <input
            type="number"
            step="0.01"
            min="0"
            className="border rounded px-3 py-2"
            placeholder="Minimum amount (optional)"
            value={form.minimumAmount}
            onChange={(e) => setForm({ ...form, minimumAmount: e.target.value })}
          />
          <input
            type="number"
            step="0.01"
            min="0"
            className="border rounded px-3 py-2"
            placeholder="Maximum discount (optional)"
            value={form.maximumDiscount}
            onChange={(e) => setForm({ ...form, maximumDiscount: e.target.value })}
          />
          <input
            type="number"
            min="1"
            className="border rounded px-3 py-2"
            placeholder="Usage limit (optional)"
            value={form.usageLimit}
            onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
          />
          <input
            type="datetime-local"
            className="border rounded px-3 py-2"
            value={form.validFrom}
            onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
            required
          />
          <input
            type="datetime-local"
            className="border rounded px-3 py-2"
            value={form.validUntil}
            onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
            required
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete coupon"}
          </button>
        </div>
      </form>
    </div>
  );
}
