"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Building2 } from "lucide-react";
import { ESEWA_LOGO_SRC } from "@/lib/branding";

interface PaymentMethodProps {
  selectedMethod?: string;
  onMethodChange?: (method: string) => void;
}

const PaymentMethod = ({ selectedMethod, onMethodChange }: PaymentMethodProps) => {
  const [payment, setPayment] = useState(selectedMethod || "esewa");

  useEffect(() => {
    if (selectedMethod) setPayment(selectedMethod);
  }, [selectedMethod]);

  const handlePaymentChange = (method: string) => {
    setPayment(method);
    onMethodChange?.(method);
  };

  return (
    <div className="bg-white shadow-1 rounded-[10px] mt-7.5">
      <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">
        <h3 className="font-medium text-xl text-dark">Payment Method</h3>
      </div>

      <div className="p-4 sm:px-8.5">
        <div className="flex flex-col gap-3">
          <label
            htmlFor="esewa"
            className="flex cursor-pointer select-none items-center gap-4"
          >
            <div className="relative">
              <input
                type="radio"
                name="paymentMethod"
                id="esewa"
                className="sr-only"
                checked={payment === "esewa"}
                onChange={() => handlePaymentChange("esewa")}
              />
              <div
                className={`flex h-4 w-4 items-center justify-center rounded-full ${
                  payment === "esewa" ? "border-4 border-blue" : "border border-gray-4"
                }`}
              />
            </div>
            <div
              className={`rounded-md border-[0.5px] py-3.5 px-5 ease-out duration-200 hover:bg-gray-2 hover:border-transparent hover:shadow-none min-w-[240px] flex-1 ${
                payment === "esewa"
                  ? "border-transparent bg-gray-2"
                  : " border-gray-4 shadow-1"
              }`}
            >
              <div className="flex items-center">
                <div className="pr-2.5 flex shrink-0 items-center justify-center rounded-md bg-black px-2 py-1.5">
                  <Image
                    src={ESEWA_LOGO_SRC}
                    alt="eSewa"
                    width={120}
                    height={36}
                    className="h-7 w-auto max-w-[118px] object-contain object-left"
                  />
                </div>
                <div className="border-l border-gray-4 pl-2.5">
                  <p className="font-medium text-dark">eSewa</p>
                  <p className="text-custom-xs text-dark-4 mt-0.5">Pay online with eSewa</p>
                </div>
              </div>
            </div>
          </label>

          <label
            htmlFor="bank"
            className="flex cursor-pointer select-none items-center gap-4"
          >
            <div className="relative">
              <input
                type="radio"
                name="paymentMethod"
                id="bank"
                className="sr-only"
                checked={payment === "bank"}
                onChange={() => handlePaymentChange("bank")}
              />
              <div
                className={`flex h-4 w-4 items-center justify-center rounded-full ${
                  payment === "bank" ? "border-4 border-blue" : "border border-gray-4"
                }`}
              />
            </div>
            <div
              className={`rounded-md border-[0.5px] py-3.5 px-5 ease-out duration-200 hover:bg-gray-2 hover:border-transparent hover:shadow-none min-w-[240px] flex-1 ${
                payment === "bank"
                  ? "border-transparent bg-gray-2"
                  : " border-gray-4 shadow-1"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gray-3 text-dark">
                  <Building2 className="h-5 w-5" aria-hidden />
                </div>
                <div>
                  <p className="font-medium text-dark">Bank transfer</p>
                  <p className="text-custom-xs text-dark-4 mt-0.5">
                    Transfer the total from your bank; we confirm and process your order
                  </p>
                </div>
              </div>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethod;
