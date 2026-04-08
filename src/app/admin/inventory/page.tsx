"use client";
export const dynamic = 'force-dynamic';
import { useEffect, useState } from "react";
import AddInventoryProductModal from "@/components/admin/AddInventoryProductModal";

export default function AdminInventory() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Record<string, { stockQuantity: string; lowStockThreshold: string }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState(false);
  const [selectedProductVariants, setSelectedProductVariants] = useState<any[]>([]);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [adjustForm, setAdjustForm] = useState({
    productId: "",
    variantId: "",
    quantity: "",
    transactionType: "purchase",
    purchasedFrom: "",
    sellerLocation: "",
    sellerPhone: "",
    invoiceNumber: "",
    referenceType: "manual",
    referenceId: "",
    notes: "",
  });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [inventoryData, lowStockData] = await Promise.all([
        fetch("/api/v1/admin/inventory").then((res) => res.json()),
        fetch("/api/v1/admin/inventory/low-stock").then((res) => res.json()),
      ]);
      if (inventoryData.success) {
        const rows = inventoryData.data.data || [];
        setInventory(rows);
        setEditing(
          Object.fromEntries(
            rows.map((p: any) => [
              p.id,
              {
                stockQuantity: String(p.stockQuantity ?? 0),
                lowStockThreshold: String(p.lowStockThreshold ?? 0),
              },
            ])
          )
        );
      }
      if (lowStockData.success) {
        setLowStock(lowStockData.data || []);
      }
      const productsRes = await fetch("/api/v1/admin/products?limit=1000");
      const productsData = await productsRes.json();
      if (productsData.success) {
        const list = productsData.data?.data || productsData.data || [];
        setAllProducts(list);
        setAdjustForm((prev) => ({
          ...prev,
          productId: prev.productId || list[0]?.id || "",
        }));
      }
    } catch {
      setError("Failed to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const loadVariants = async () => {
      if (!adjustForm.productId) {
        setSelectedProductVariants([]);
        return;
      }
      try {
        const res = await fetch(`/api/v1/admin/products/${adjustForm.productId}`);
        const data = await res.json();
        const variants = data?.data?.variants || [];
        setSelectedProductVariants(variants);
        setAdjustForm((prev) => ({
          ...prev,
          variantId: variants.length > 0 ? prev.variantId || variants[0].id : "",
        }));
      } catch {
        setSelectedProductVariants([]);
      }
    };
    loadVariants();
  }, [adjustForm.productId]);

  const saveRow = async (productId: string) => {
    const row = editing[productId];
    if (!row) return;
    setSavingId(productId);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/v1/admin/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stockQuantity: Number(row.stockQuantity),
          lowStockThreshold: Number(row.lowStockThreshold),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update inventory row");
      }
      setMessage("Inventory row updated.");
      await load();
    } catch (e: any) {
      setError(e?.message || "Failed to update inventory row");
    } finally {
      setSavingId(null);
    }
  };

  const deleteRow = async (productId: string) => {
    if (!confirm("Delete this product from inventory? This also deletes the product.")) return;
    setDeletingId(productId);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/v1/admin/products/${productId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete product");
      }
      setMessage("Product deleted.");
      await load();
    } catch (e: any) {
      setError(e?.message || "Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  const createAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdjusting(true);
    setError("");
    setMessage("");
    try {
      const uuidLike =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          adjustForm.referenceId.trim()
        );
      const payload = {
        productId: adjustForm.productId,
        variantId: adjustForm.variantId || undefined,
        quantity: Number(adjustForm.quantity),
        transactionType: adjustForm.transactionType,
        referenceType: adjustForm.referenceType || undefined,
        referenceId: uuidLike ? adjustForm.referenceId.trim() : undefined,
        notes: [
          adjustForm.purchasedFrom
            ? `Purchased From: ${adjustForm.purchasedFrom}`
            : "",
          adjustForm.sellerLocation
            ? `Seller Location: ${adjustForm.sellerLocation}`
            : "",
          adjustForm.sellerPhone ? `Seller Phone: ${adjustForm.sellerPhone}` : "",
          adjustForm.invoiceNumber
            ? `Invoice/Challan: ${adjustForm.invoiceNumber}`
            : "",
          adjustForm.notes ? `Notes: ${adjustForm.notes}` : "",
        ]
          .filter(Boolean)
          .join(" | ") || undefined,
      };
      const res = await fetch("/api/v1/admin/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to create inventory adjustment");
      }
      setAdjustForm((prev) => ({
        ...prev,
        variantId: "",
        quantity: "",
        purchasedFrom: "",
        sellerLocation: "",
        sellerPhone: "",
        invoiceNumber: "",
        referenceType: "manual",
        referenceId: "",
        notes: "",
      }));
      setShowTransactionModal(false);
      setMessage("Inventory transaction created.");
      await load();
    } catch (e: any) {
      setError(e?.message || "Failed to create inventory adjustment");
    } finally {
      setAdjusting(false);
    }
  };

  if (loading) {
    return <div>Loading inventory...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Inventory Management</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {message && <p className="mb-3 text-sm text-green-700">{message}</p>}

      <div className="mb-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setShowAddProductModal(true)}
          className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700"
        >
          Add product to inventory
        </button>
        <button
          type="button"
          onClick={() => setShowTransactionModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Create Inventory Transaction
        </button>
      </div>

      <AddInventoryProductModal
        open={showAddProductModal}
        onClose={() => setShowAddProductModal(false)}
        onSuccess={async () => {
          setMessage("Product created and linked to inventory.");
          await load();
        }}
      />

      {showTransactionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-3xl rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="text-lg font-semibold">Create Inventory Transaction</h2>
              <button
                type="button"
                onClick={() => setShowTransactionModal(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                ✕
              </button>
            </div>
            <form onSubmit={createAdjustment} className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  className="border rounded px-3 py-2"
                  value={adjustForm.productId}
                  onChange={(e) =>
                    setAdjustForm({
                      ...adjustForm,
                      productId: e.target.value,
                      variantId: "",
                    })
                  }
                  required
                >
                  {allProducts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} ({item.sku})
                    </option>
                  ))}
                </select>
                <select
                  className="border rounded px-3 py-2"
                  value={adjustForm.transactionType}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, transactionType: e.target.value })
                  }
                >
                  <option value="purchase">Purchase (+)</option>
                  <option value="return">Return (+)</option>
                  <option value="adjustment">Adjustment (set absolute stock)</option>
                </select>
                <select
                  className="border rounded px-3 py-2"
                  value={adjustForm.variantId}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, variantId: e.target.value })
                  }
                  disabled={selectedProductVariants.length === 0}
                >
                  <option value="">
                    {selectedProductVariants.length === 0
                      ? "No variants (base product stock)"
                      : "Select variant (optional)"}
                  </option>
                  {selectedProductVariants.map((variant) => (
                    <option key={variant.id} value={variant.id}>
                      {variant.name} (SKU: {variant.sku}, Stock: {variant.stockQuantity})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  className="border rounded px-3 py-2"
                  placeholder={
                    adjustForm.transactionType === "adjustment"
                      ? "New stock quantity"
                      : "Quantity"
                  }
                  value={adjustForm.quantity}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, quantity: e.target.value })
                  }
                  required
                />
                <input
                  className="border rounded px-3 py-2"
                  placeholder="Purchased From / Vendor Name"
                  value={adjustForm.purchasedFrom}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, purchasedFrom: e.target.value })
                  }
                />
                <input
                  className="border rounded px-3 py-2"
                  placeholder="Seller Location"
                  value={adjustForm.sellerLocation}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, sellerLocation: e.target.value })
                  }
                />
                <input
                  className="border rounded px-3 py-2"
                  placeholder="Seller Phone Number"
                  value={adjustForm.sellerPhone}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, sellerPhone: e.target.value })
                  }
                />
                <input
                  className="border rounded px-3 py-2"
                  placeholder="Invoice / Challan Number"
                  value={adjustForm.invoiceNumber}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, invoiceNumber: e.target.value })
                  }
                />
                <select
                  className="border rounded px-3 py-2"
                  value={adjustForm.referenceType}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, referenceType: e.target.value })
                  }
                >
                  <option value="manual">Manual</option>
                  <option value="purchase_order">Purchase Order</option>
                  <option value="supplier_invoice">Supplier Invoice</option>
                </select>
                <input
                  className="border rounded px-3 py-2"
                  placeholder="Reference ID (UUID optional)"
                  value={adjustForm.referenceId}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, referenceId: e.target.value })
                  }
                />
              </div>
              <textarea
                className="w-full border rounded px-3 py-2"
                placeholder="Additional notes"
                value={adjustForm.notes}
                onChange={(e) => setAdjustForm({ ...adjustForm, notes: e.target.value })}
                rows={3}
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTransactionModal(false)}
                  className="px-4 py-2 border rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjusting}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-60"
                >
                  {adjusting ? "Saving..." : "Create transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {lowStock.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">
            Low Stock Alert ({lowStock.length} products)
          </h2>
          <ul className="list-disc list-inside">
            {lowStock.slice(0, 5).map((product: any) => (
              <li key={product.id} className="text-yellow-700">
              {product.title} - Stock: {product.stockQuantity} (Threshold: {product.lowStockThreshold})
            </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                SKU
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Product
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Stock Quantity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Low Stock Threshold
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
            {inventory.map((item) => (
              <tr key={item.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {item.sku}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{item.title}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <input
                    type="number"
                    min="0"
                    className="w-28 border rounded px-2 py-1"
                    value={editing[item.id]?.stockQuantity ?? ""}
                    onChange={(e) =>
                      setEditing((prev) => ({
                        ...prev,
                        [item.id]: { ...prev[item.id], stockQuantity: e.target.value },
                      }))
                    }
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <input
                    type="number"
                    min="0"
                    className="w-28 border rounded px-2 py-1"
                    value={editing[item.id]?.lowStockThreshold ?? ""}
                    onChange={(e) =>
                      setEditing((prev) => ({
                        ...prev,
                        [item.id]: { ...prev[item.id], lowStockThreshold: e.target.value },
                      }))
                    }
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {item.stockQuantity <= item.lowStockThreshold ? (
                    <span className="px-2 py-1 text-xs rounded bg-red-100 text-red-800">
                      Low Stock
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs rounded bg-green-100 text-green-800">
                      In Stock
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveRow(item.id)}
                      disabled={savingId === item.id}
                      className="px-2 py-1 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
                    >
                      {savingId === item.id ? "Saving..." : "Update"}
                    </button>
                    <button
                      onClick={() => deleteRow(item.id)}
                      disabled={deletingId === item.id}
                      className="px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      {deletingId === item.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
