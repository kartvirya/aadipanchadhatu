/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

function parseAddress(address: unknown): Record<string, any> {
  if (!address) return {};
  if (typeof address === "string") {
    try {
      return JSON.parse(address);
    } catch {
      return { addressLine1: address };
    }
  }
  if (typeof address === "object") return address as Record<string, any>;
  return {};
}

function money(value: any) {
  return `Rs ${Number(value || 0).toLocaleString()}`;
}

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : "";
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("pending");
  const [paymentStatus, setPaymentStatus] = useState("pending");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(`/api/v1/admin/orders/${id}`, {
          cache: "no-store",
          credentials: "include",
        });
        const data = await res.json();

        if (!res.ok || !data?.success) {
          throw new Error(data?.message || "Failed to load order");
        }

        if (!cancelled) {
          setOrder(data.data);
          setStatus(data.data.status || "pending");
          setPaymentStatus(data.data.paymentStatus || "pending");
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || "Failed to load order");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const shippingAddress = useMemo(
    () => parseAddress(order?.shippingAddress),
    [order?.shippingAddress]
  );
  const billingAddress = useMemo(
    () => parseAddress(order?.billingAddress),
    [order?.billingAddress]
  );

  const handleStatusUpdate = async () => {
    if (!id) return;
    setUpdatingStatus(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/admin/orders/${id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, paymentStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to update order status");
      }
      setOrder(data.data);
      setStatus(data.data.status || status);
      setPaymentStatus(data.data.paymentStatus || paymentStatus);
    } catch (e: any) {
      setError(e?.message || "Failed to update order status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (!id) {
    return <div className="text-sm text-red-600">Invalid order URL.</div>;
  }

  if (loading) {
    return <div className="text-sm text-gray-600">Loading order...</div>;
  }

  if (error || !order) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-600">{error || "Order not found."}</p>
        <Link
          href="/admin/orders"
          className="inline-block rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Back to orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Order #{order.orderNumber}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Back to orders
        </Link>
      </div>
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-5">
          <h2 className="text-lg font-semibold mb-4">Items</h2>
          <div className="space-y-4">
            {order.items.map((item) => {
              const snapshot = (item.productSnapshot || {}) as any;
              const title = snapshot.title || item.product?.title || "Product";
              const sku = snapshot.sku || item.product?.sku || "N/A";
              const image =
                snapshot.images?.[0]?.imageUrl ||
                snapshot.images?.[0] ||
                item.product?.images?.[0]?.imageUrl;
              const allImages = [
                ...(snapshot.images || []),
                ...(item.product?.images || []),
              ]
                .map((img: any) => img?.imageUrl || img)
                .filter(Boolean);

              return (
                <div
                  key={item.id}
                  className="flex items-center gap-4 border rounded-lg p-3"
                >
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt={title}
                      className="h-16 w-16 rounded object-cover border"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded bg-gray-100 border" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{title}</p>
                    <p className="text-sm text-gray-500">SKU: {sku}</p>
                    {allImages.length > 1 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {allImages.slice(1, 5).map((img: string, idx: number) => (
                          <img
                            key={`${item.id}-thumb-${idx}`}
                            src={img}
                            alt={`${title} ${idx + 2}`}
                            className="h-10 w-10 rounded border object-cover"
                          />
                        ))}
                      </div>
                    )}
                    <p className="text-sm text-gray-500">
                      {money(item.unitPrice)} x {item.quantity}
                    </p>
                  </div>
                  <div className="font-semibold text-gray-900">
                    {money(item.totalPrice)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-5">
            <h2 className="text-lg font-semibold mb-3">Summary</h2>
            <div className="mb-4 border-b border-gray-200 pb-4">
              <p className="text-sm font-medium text-gray-800 mb-2">Update Order</p>
              <div className="grid grid-cols-1 gap-2">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="refunded">Refunded</option>
                </select>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="pending">Payment Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={updatingStatus}
                  className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {updatingStatus ? "Updating..." : "Save Status"}
                </button>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className="font-medium capitalize">{order.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment</span>
                <span className="font-medium capitalize">
                  {order.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Method</span>
                <span className="font-medium capitalize">
                  {order.paymentMethod || "N/A"}
                </span>
              </div>
              <hr />
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>{money(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span>{money(order.shippingCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Discount</span>
                <span>-{money(order.discountAmount)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-1">
                <span>Total</span>
                <span>{money(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-5">
            <h2 className="text-lg font-semibold mb-3">Customer</h2>
            <div className="text-sm space-y-1">
              <p className="font-medium text-gray-900">
                {order.user?.fullName || "Guest"}
              </p>
              <p className="text-gray-600">{order.user?.email || "N/A"}</p>
              <p className="text-gray-600">{order.user?.phone || ""}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-5">
          <h2 className="text-lg font-semibold mb-3">Shipping Address</h2>
          <div className="text-sm text-gray-700">
            <p>{shippingAddress.fullName}</p>
            <p>{shippingAddress.addressLine1}</p>
            {shippingAddress.addressLine2 && <p>{shippingAddress.addressLine2}</p>}
            <p>
              {shippingAddress.city}
              {shippingAddress.state ? `, ${shippingAddress.state}` : ""}
              {shippingAddress.postalCode ? ` ${shippingAddress.postalCode}` : ""}
            </p>
            <p>{shippingAddress.country || "Nepal"}</p>
            {shippingAddress.phone && <p>Phone: {shippingAddress.phone}</p>}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-5">
          <h2 className="text-lg font-semibold mb-3">Billing Address</h2>
          <div className="text-sm text-gray-700">
            <p>{billingAddress.fullName}</p>
            <p>{billingAddress.addressLine1}</p>
            {billingAddress.addressLine2 && <p>{billingAddress.addressLine2}</p>}
            <p>
              {billingAddress.city}
              {billingAddress.state ? `, ${billingAddress.state}` : ""}
              {billingAddress.postalCode ? ` ${billingAddress.postalCode}` : ""}
            </p>
            <p>{billingAddress.country || "Nepal"}</p>
            {billingAddress.phone && <p>Phone: {billingAddress.phone}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
