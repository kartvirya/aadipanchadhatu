import React, { useState } from "react";

const ShippingMethod = () => {
  const [shippingMethod, setShippingMethod] = useState("elite");
  return (
    <div className="bg-white shadow-1 rounded-[10px] mt-7.5">
      <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">
        <h3 className="font-medium text-xl text-dark">Shipping Method</h3>
      </div>

      <div className="p-4 sm:p-8.5">
        <div className="flex flex-col gap-4">
          <label
            htmlFor="elite"
            className="flex cursor-pointer select-none items-center gap-3.5"
          >
            <div className="relative">
              <input
                type="radio"
                name="shippingMethod"
                id="elite"
                className="sr-only"
                checked={shippingMethod === "elite"}
                onChange={() => setShippingMethod("elite")}
              />
              <div
                className={`flex h-4 w-4 items-center justify-center rounded-full ${
                  shippingMethod === "elite"
                    ? "border-4 border-blue"
                    : "border border-gray-4"
                }`}
              ></div>
            </div>

            <div className="rounded-md border-[0.5px] py-3.5 px-5 ease-out duration-200 hover:bg-gray-2 hover:border-transparent hover:shadow-none">
              <div className="flex items-center">
                <div className="pr-4 min-w-[64px]">
                  <p className="font-bold text-blue text-lg">Elite</p>
                </div>

                <div className="border-l border-gray-4 pl-4">
                  <p className="font-semibold text-dark">Rs 100.00</p>
                  <p className="text-custom-xs">Elite Logistics</p>
                </div>
              </div>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
};

export default ShippingMethod;
