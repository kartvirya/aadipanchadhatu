"use client";

import { useState } from "react";
import Image from "next/image";
import { ESEWA_LOGO_SRC } from "@/lib/branding";

interface EsewaPaymentButtonProps {
  orderId: string;
  amount: number;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export default function EsewaPaymentButton({
  orderId,
  amount,
  onSuccess,
  onError,
}: EsewaPaymentButtonProps) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);

    try {
      const baseUrl = window.location.origin;
      const response = await fetch('/api/v1/checkout/payment/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          paymentMethod: 'esewa',
          returnUrl: `${baseUrl}/checkout/payment/success`,
          failureUrl: `${baseUrl}/checkout/payment/failure`,
        }),
      });

      const data = await response.json();

      if (data.success && data.data.paymentUrl) {
        // Redirect to eSewa payment page
        window.location.href = data.data.paymentUrl;
      } else {
        const errorMsg = data.message || 'Payment initiation failed';
        onError?.(errorMsg);
        alert(errorMsg);
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      const errorMsg = error.message || 'An error occurred during payment';
      onError?.(errorMsg);
      alert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handlePayment}
      disabled={loading}
      aria-label={`Pay with eSewa, amount NPR ${amount.toLocaleString()}`}
      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
    >
      {loading ? (
        <>
          <svg
            className="animate-spin h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Processing...
        </>
      ) : (
        <>
          <span className="inline-flex shrink-0 items-center justify-center rounded bg-black/90 px-1.5 py-0.5">
            <Image
              src={ESEWA_LOGO_SRC}
              alt=""
              width={88}
              height={28}
              className="h-6 w-auto max-w-[92px] object-contain object-left brightness-110"
              aria-hidden
            />
          </span>
          <span>Pay with eSewa — NPR {amount.toLocaleString()}</span>
        </>
      )}
    </button>
  );
}
