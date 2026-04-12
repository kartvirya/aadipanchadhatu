"use client";
import React, { useEffect, useRef, useState } from "react";

interface CouponProps {
  subtotal?: number;
  onApplyCoupon?: (discount: number) => void;
  onCouponCodeChange?: (code: string) => void;
}

const Coupon = ({ subtotal = 0, onApplyCoupon, onCouponCodeChange }: CouponProps) => {
  const [couponCode, setCouponCode] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const prevSubtotalRef = useRef(subtotal);
  const appliedCodeRef = useRef(appliedCode);
  const onApplyCouponRef = useRef(onApplyCoupon);
  const onCouponCodeChangeRef = useRef(onCouponCodeChange);
  appliedCodeRef.current = appliedCode;
  onApplyCouponRef.current = onApplyCoupon;
  onCouponCodeChangeRef.current = onCouponCodeChange;

  /** When cart subtotal changes, invalidate an applied coupon (discount must be recomputed). */
  useEffect(() => {
    const prev = prevSubtotalRef.current;
    if (prev === subtotal) return;
    prevSubtotalRef.current = subtotal;
    if (!appliedCodeRef.current) return;
    setAppliedCode("");
    setSuccess("");
    onApplyCouponRef.current?.(0);
    onCouponCodeChangeRef.current?.("");
  }, [subtotal]);

  const handleApply = async () => {
    setError("");
    setSuccess("");

    if (!couponCode.trim()) {
      setError("Please enter a coupon code");
      return;
    }

    if (!Number.isFinite(subtotal) || subtotal <= 0) {
      setError("Add items to your cart before applying a coupon.");
      return;
    }

    try {
      const res = await fetch("/api/v1/checkout/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim(), amount: subtotal }),
      });
      const data = await res.json();

      if (data.success && data.data?.discountAmount != null) {
        const discount = Math.min(Number(data.data.discountAmount), subtotal);
        const normalizedCode = String(data.data.code || couponCode).trim().toUpperCase();
        onApplyCoupon?.(discount);
        setAppliedCode(normalizedCode);
        onCouponCodeChange?.(normalizedCode);
        setSuccess(`Coupon applied! You save Rs ${discount.toFixed(2)}`);
        setCouponCode(normalizedCode);
      } else {
        onApplyCoupon?.(0);
        onCouponCodeChange?.("");
        setAppliedCode("");
        setError(data.message || "Invalid coupon code");
      }
    } catch (err) {
      onApplyCoupon?.(0);
      onCouponCodeChange?.("");
      setAppliedCode("");
      setError("Failed to apply coupon");
    }
  };

  return (
    <div className="bg-white shadow-1 rounded-[10px] mt-7.5">
      <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">
        <h3 className="font-medium text-xl text-dark">Have any Coupon Code?</h3>
      </div>

      <div className="py-8 px-4 sm:px-8.5">
        {/* Must not use <form> here: checkout page wraps the column in a parent <form> for place order. */}
        <div className="flex gap-4">
          <input
            type="text"
            name="couponCode"
            id="checkout-coupon-code"
            autoComplete="off"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void handleApply();
              }
            }}
            placeholder="Enter coupon code"
            className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
          />

          <button
            type="button"
            onClick={() => void handleApply()}
            className="inline-flex font-medium text-white bg-blue py-3 px-6 rounded-md ease-out duration-200 hover:bg-blue-dark"
          >
            Apply
          </button>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        {success && <p className="text-green-600 text-sm mt-2">{success}</p>}
      </div>
    </div>
  );
};

export default Coupon;
