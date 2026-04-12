"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Breadcrumb from "../Common/Breadcrumb";
const OrderSuccess = () => {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    fetch(`/api/v1/user/orders/${orderId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) setOrder(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [orderId]);

  return (
    <>
      <Breadcrumb title="Order Success" pages={["order success"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="bg-white rounded-xl shadow-1 p-8 sm:p-12 text-center">
            <div className="mb-6">
              <svg
                className="mx-auto w-16 h-16 text-green"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-dark mb-2">
              Thank you for your order!
            </h1>
            <p className="text-dark-2 mb-6">
              Your order has been placed successfully. We&apos;ll send you an email
              confirmation shortly.
            </p>
            {loading && orderId && (
              <p className="text-dark-2 mb-6">Loading order details...</p>
            )}
            {order && (
              <div className="space-y-4 mb-6 text-left">
                <div className="bg-gray-1 rounded-lg p-4">
                  <p className="text-custom-sm text-dark">
                    <strong>Order #:</strong> {order.orderNumber}
                  </p>
                  <p className="text-custom-sm text-dark mt-1">
                    <strong>Total:</strong> Rs {Number(order.totalAmount).toLocaleString()}
                  </p>
                  {order.paymentMethod === "cod" && (
                    <p className="text-custom-sm text-dark-2 mt-2">
                      Payment: <strong>Cash on delivery</strong> — please have the order total ready when your
                      delivery arrives.
                    </p>
                  )}
                </div>
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/my-account"
                className="inline-flex font-medium text-white bg-blue py-3 px-7 rounded-md hover:bg-blue-dark transition-colors"
              >
                View My Orders
              </Link>
              <Link
                href="/shop-with-sidebar"
                className="inline-flex font-medium text-dark border border-gray-3 py-3 px-7 rounded-md hover:bg-gray-1 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default OrderSuccess;
