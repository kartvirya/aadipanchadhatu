"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const REASON_LABELS: Record<string, string> = {
  defective: "Defective",
  wrong_item: "Wrong Item",
  not_as_described: "Not as Described",
  changed_mind: "Changed Mind",
  other: "Other",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  processing: "bg-blue-100 text-blue-800",
  completed: "bg-gray-100 text-gray-800",
};

const Returns = () => {
  const [returns, setReturns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/v1/user/returns")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data?.returns) setReturns(data.data.returns);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-9.5 px-4 sm:px-7.5 xl:px-10">
        <p className="text-dark-2">Loading returns...</p>
      </div>
    );
  }

  if (returns.length === 0) {
    return (
      <div className="py-9.5 px-4 sm:px-7.5 xl:px-10">
        <p className="text-dark-2">You don&apos;t have any return requests.</p>
        <p className="text-custom-sm text-dark-2 mt-2">
          Return requests can be submitted from your order details page for delivered orders.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[770px]">
        <div className="items-center justify-between py-4.5 px-7.5 hidden md:flex border-b border-gray-3">
          <div className="min-w-[120px]">
            <p className="text-custom-sm text-dark font-medium">Order</p>
          </div>
          <div className="min-w-[100px]">
            <p className="text-custom-sm text-dark font-medium">Status</p>
          </div>
          <div className="min-w-[100px]">
            <p className="text-custom-sm text-dark font-medium">Refund</p>
          </div>
          <div className="min-w-[150px]">
            <p className="text-custom-sm text-dark font-medium">Date</p>
          </div>
          <div className="min-w-[100px]">
            <p className="text-custom-sm text-dark font-medium">Action</p>
          </div>
        </div>
        {returns.map((r) => (
          <div
            key={r.id}
            className="border-t border-gray-3 py-5 px-7.5 flex flex-col md:flex-row md:items-center gap-3"
          >
            <div className="min-w-[120px]">
              <p className="text-custom-sm text-dark font-medium">
                #{r.order?.orderNumber || r.orderId?.slice(-8)}
              </p>
            </div>
            <div className="min-w-[100px]">
              <span
                className={`inline-block text-custom-sm py-0.5 px-2.5 rounded-full capitalize ${
                  STATUS_COLORS[r.status] || "bg-gray-100 text-gray-800"
                }`}
              >
                {r.status}
              </span>
            </div>
            <div className="min-w-[100px]">
              <p className="text-custom-sm text-dark">
                {r.refundAmount != null
                  ? `Rs. ${Number(r.refundAmount).toLocaleString()}`
                  : "-"}
              </p>
            </div>
            <div className="min-w-[150px]">
              <p className="text-custom-sm text-dark-2">
                {new Date(r.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="min-w-[100px]">
              <Link
                href={`/my-account?tab=orders`}
                className="text-blue text-custom-sm hover:underline"
              >
                View Order
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Returns;
