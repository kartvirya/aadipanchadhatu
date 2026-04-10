"use client";
export const dynamic = 'force-dynamic';
import { useEffect, useState } from "react";

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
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

  const loadCoupons = () => {
    setLoading(true);
    fetch("/api/v1/admin/coupons")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCoupons(data.data.data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const toIso = (value: string) => {
    if (!value) return "";
    return new Date(value).toISOString();
  };

  const getCouponStatus = (coupon: any) => {
    const now = new Date();
    const validFrom = new Date(coupon.validFrom);
    const validUntil = new Date(coupon.validUntil);

    if (!coupon.isActive) return { label: "Inactive", className: "bg-gray-100 text-gray-800" };
    if (now < validFrom) return { label: "Scheduled", className: "bg-blue-100 text-blue-800" };
    if (now > validUntil) return { label: "Expired", className: "bg-red-100 text-red-800" };
    return { label: "Active", className: "bg-green-100 text-green-800" };
  };

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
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

      const res = await fetch("/api/v1/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to create coupon");
      }

      setShowCreate(false);
      setForm({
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
      loadCoupons();
    } catch (err: any) {
      setError(err.message || "Failed to create coupon");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div>Loading coupons...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Coupons</h1>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Add New Coupon
        </button>
      </div>

      {showCreate && (
        <form onSubmit={onCreate} className="bg-white rounded-lg shadow p-4 mb-6 space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              className="border rounded px-3 py-2"
              placeholder="Coupon code (e.g. NEW10)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              required
            />
            <select
              className="border rounded px-3 py-2"
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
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
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create Coupon"}
          </button>
        </form>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Discount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Usage
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Valid Until
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {coupons.map((coupon) => {
              const status = getCouponStatus(coupon);
              return (
              <tr key={coupon.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {coupon.code}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {coupon.discountType === "percentage"
                    ? `${coupon.discountValue}%`
                    : `NPR ${coupon.discountValue}`}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {coupon.usedCount} / {coupon.usageLimit || "∞"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(coupon.validUntil).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs rounded ${status.className}`}>
                    {status.label}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <a
                    href={`/admin/coupons/${coupon.id}`}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    Edit
                  </a>
                </td>
              </tr>
            )})}
          </tbody>
        </table>
      </div>
    </div>
  );
}
