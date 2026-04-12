"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";

type OfferRow = {
  id: string;
  productId: string;
  discountType: string;
  percentOff: string | number | null;
  salePrice: string | number | null;
  startsAt: string | null;
  endsAt: string | null;
  title: string | null;
  isActive: boolean;
  sortOrder: number;
  product: {
    id: string;
    title: string;
    sku: string;
    status: string;
    slug: string;
  };
};

type ProductPick = { id: string; title: string; sku: string };

export default function AdminOffersPage() {
  const [offers, setOffers] = useState<OfferRow[]>([]);
  const [products, setProducts] = useState<ProductPick[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");

  const [form, setForm] = useState({
    productId: "",
    discountType: "percentage" as "percentage" | "fixed_price",
    percentOff: "",
    salePrice: "",
    startsAt: "",
    endsAt: "",
    title: "Nepali New Year Offer",
    sortOrder: "0",
    isActive: true,
  });

  const loadOffers = () => {
    setLoading(true);
    fetch("/api/v1/admin/product-offers?limit=100")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data?.data) setOffers(d.data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const loadProducts = () => {
    const q = productSearch.trim();
    const url = q
      ? `/api/v1/admin/products?status=published&limit=100&search=${encodeURIComponent(q)}`
      : `/api/v1/admin/products?status=published&limit=100`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data?.data) {
          setProducts(d.data.data.map((p: any) => ({ id: p.id, title: p.title, sku: p.sku })));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadOffers();
  }, []);

  useEffect(() => {
    const t = setTimeout(loadProducts, 300);
    return () => clearTimeout(t);
  }, [productSearch]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      productId: "",
      discountType: "percentage",
      percentOff: "",
      salePrice: "",
      startsAt: "",
      endsAt: "",
      title: "Nepali New Year Offer",
      sortOrder: "0",
      isActive: true,
    });
  };

  const startEdit = (o: OfferRow) => {
    setEditingId(o.id);
    setForm({
      productId: o.productId,
      discountType: o.discountType as "percentage" | "fixed_price",
      percentOff: o.percentOff != null ? String(o.percentOff) : "",
      salePrice: o.salePrice != null ? String(o.salePrice) : "",
      startsAt: o.startsAt ? o.startsAt.slice(0, 16) : "",
      endsAt: o.endsAt ? o.endsAt.slice(0, 16) : "",
      title: o.title || "",
      sortOrder: String(o.sortOrder ?? 0),
      isActive: o.isActive,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toIso = (local: string) => {
    if (!local) return undefined;
    return new Date(local).toISOString();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload: Record<string, unknown> = {
        discountType: form.discountType,
        title: form.title || null,
        sortOrder: parseInt(form.sortOrder || "0", 10) || 0,
        isActive: form.isActive,
      };
      if (form.startsAt) payload.startsAt = toIso(form.startsAt);
      else payload.startsAt = null;
      if (form.endsAt) payload.endsAt = toIso(form.endsAt);
      else payload.endsAt = null;

      if (form.discountType === "percentage") {
        payload.percentOff = parseFloat(form.percentOff);
      } else {
        payload.salePrice = parseFloat(form.salePrice);
      }

      if (editingId) {
        const res = await fetch(`/api/v1/admin/product-offers/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Update failed");
      } else {
        if (!form.productId) throw new Error("Select a product");
        payload.productId = form.productId;
        const res = await fetch("/api/v1/admin/product-offers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Create failed");
      }

      setShowForm(false);
      resetForm();
      loadOffers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm("Remove this offer? Product list prices are unchanged.")) return;
    const res = await fetch(`/api/v1/admin/product-offers/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok || !data.success) {
      alert(data.message || "Delete failed");
      return;
    }
    loadOffers();
  };

  if (loading) {
    return <div className="p-6">Loading offers…</div>;
  }

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Festive offers</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Add products to the Nepali New Year (or any) campaign with a percentage or fixed sale price.
            Shoppers see these on the home page and pay the offer price at checkout. The home section only lists
            offers that are active, within start/end dates (if set), and products that are published with stock on
            the product (including available quantity when inventory uses it) or on at least one variant.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm((v) => !v);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          {showForm ? "Close form" : "Add offer"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={onSubmit} className="mb-10 border border-border rounded-lg p-6 bg-card space-y-4">
          <h2 className="text-lg font-semibold">{editingId ? "Edit offer" : "New offer"}</h2>
          {error && <p className="text-red-600 text-sm">{error}</p>}

          {!editingId && (
            <div>
              <label className="block text-sm font-medium mb-1">Product</label>
              <input
                type="text"
                placeholder="Search products…"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full border rounded px-3 py-2 mb-2"
              />
              <select
                required={!editingId}
                value={form.productId}
                onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Select a published product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.sku})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Discount type</label>
            <select
              value={form.discountType}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  discountType: e.target.value as "percentage" | "fixed_price",
                }))
              }
              className="w-full border rounded px-3 py-2"
            >
              <option value="percentage">Percentage off list price</option>
              <option value="fixed_price">Fixed sale price (simple products only)</option>
            </select>
          </div>

          {form.discountType === "percentage" ? (
            <div>
              <label className="block text-sm font-medium mb-1">Percent off</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="100"
                required
                value={form.percentOff}
                onChange={(e) => setForm((f) => ({ ...f, percentOff: e.target.value }))}
                className="w-full border rounded px-3 py-2"
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-1">Sale price (NPR)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.salePrice}
                onChange={(e) => setForm((f) => ({ ...f, salePrice: e.target.value }))}
                className="w-full border rounded px-3 py-2"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Badge / label (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Start (optional)</label>
              <input
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">End (optional)</label>
              <input
                type="datetime-local"
                value={form.endsAt}
                onChange={(e) => setForm((f) => ({ ...f, endsAt: e.target.value }))}
                className="w-full border rounded px-3 py-2"
              />
            </div>
          </div>

          <div className="flex gap-4 items-center">
            <div>
              <label className="block text-sm font-medium mb-1">Sort order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                className="w-32 border rounded px-3 py-2"
              />
            </div>
            <label className="flex items-center gap-2 mt-6">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              />
              Active
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? "Saving…" : editingId ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="px-4 py-2 border rounded"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-3">Product</th>
              <th className="text-left p-3">Discount</th>
              <th className="text-left p-3">Schedule</th>
              <th className="text-left p-3">Sort</th>
              <th className="text-left p-3">Status</th>
              <th className="text-right p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {offers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                  No offers yet. Add one to show products on the home page.
                </td>
              </tr>
            ) : (
              offers.map((o) => (
                <tr key={o.id} className="border-t">
                  <td className="p-3">
                    <div className="font-medium">{o.product.title}</div>
                    <div className="text-muted-foreground text-xs">{o.product.sku}</div>
                  </td>
                  <td className="p-3">
                    {o.discountType === "percentage" ? (
                      <span>{String(o.percentOff)}% off</span>
                    ) : (
                      <span>NPR {Number(o.salePrice).toLocaleString()}</span>
                    )}
                    {o.title && <div className="text-xs text-muted-foreground mt-0.5">{o.title}</div>}
                  </td>
                  <td className="p-3 text-xs">
                    {o.startsAt ? new Date(o.startsAt).toLocaleString() : "—"}
                    <br />
                    {o.endsAt ? new Date(o.endsAt).toLocaleString() : "—"}
                  </td>
                  <td className="p-3">{o.sortOrder}</td>
                  <td className="p-3">{o.isActive ? "On" : "Off"}</td>
                  <td className="p-3 text-right space-x-2">
                    <button type="button" className="text-blue-600 hover:underline" onClick={() => startEdit(o)}>
                      Edit
                    </button>
                    <button type="button" className="text-red-600 hover:underline" onClick={() => onDelete(o.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
