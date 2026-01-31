"use client";
import React, { useState } from "react";

interface CouponProps {
  onApplyCoupon?: (discount: number) => void;
}

const Coupon = ({ onApplyCoupon }: CouponProps) => {
  const [couponCode, setCouponCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!couponCode.trim()) {
      setError("Please enter a coupon code");
      return;
    }

    try {
      // TODO: Call coupon validation API
      // For now, simulate a hardcoded coupon
      if (couponCode.toUpperCase() === "SAVE10") {
        const discount = 10; // $10 discount
        onApplyCoupon?.(discount);
        setSuccess("Coupon applied successfully!");
      } else {
        setError("Invalid coupon code");
      }
    } catch (err) {
      setError("Failed to apply coupon");
    }
  };

  return (
    <div className="bg-white shadow-1 rounded-[10px] mt-7.5">
      <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">
        <h3 className="font-medium text-xl text-dark">Have any Coupon Code?</h3>
      </div>

      <div className="py-8 px-4 sm:px-8.5">
        <form onSubmit={handleApply}>
          <div className="flex gap-4">
            <input
              type="text"
              name="coupon"
              id="coupon"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Enter coupon code"
              className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
            />

            <button
              type="submit"
              className="inline-flex font-medium text-white bg-blue py-3 px-6 rounded-md ease-out duration-200 hover:bg-blue-dark"
            >
              Apply
            </button>
          </div>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          {success && <p className="text-green-600 text-sm mt-2">{success}</p>}
        </form>
      </div>
    </div>
  );
};

export default Coupon;
