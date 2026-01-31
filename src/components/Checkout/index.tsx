"use client";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { selectCartItems, selectTotalPrice } from "@/redux/features/cart-slice";
import Breadcrumb from "../Common/Breadcrumb";
import Login from "./Login";
import Shipping from "./Shipping";
import ShippingMethod from "./ShippingMethod";
import PaymentMethod from "./PaymentMethod";
import Coupon from "./Coupon";
import Billing from "./Billing";

const Checkout = () => {
  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectTotalPrice);
  const [shippingFee] = useState(15.00);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cartTotal;
  const total = subtotal + shippingFee - discount;

  const initiateEsewaPayment = (orderId: string, amount: number) => {
    // eSewa payment configuration
    const path = "https://uat.esewa.com.np/epay/main"; // Use production URL in production
    const params = {
      amt: amount.toFixed(2),
      psc: "0",
      pdc: "0",
      txAmt: "0",
      tAmt: amount.toFixed(2),
      pid: orderId,
      scd: process.env.NEXT_PUBLIC_ESEWA_MERCHANT_CODE || "EPAYTEST", // Your eSewa merchant code
      su: `${window.location.origin}/api/v1/payment/esewa/success`,
      fu: `${window.location.origin}/api/v1/payment/esewa/failure`,
    };

    // Create form and submit
    const form = document.createElement("form");
    form.setAttribute("method", "POST");
    form.setAttribute("action", path);

    Object.entries(params).forEach(([key, value]) => {
      const input = document.createElement("input");
      input.setAttribute("type", "hidden");
      input.setAttribute("name", key);
      input.setAttribute("value", value);
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      return;
    }

    setIsProcessing(true);

    try {
      // Create order first
      const orderData = {
        items: cartItems.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: Number(item.price),
          discountedPrice: item.discountedPrice ? Number(item.discountedPrice) : undefined,
        })),
        subtotal,
        shippingFee,
        discount,
        total,
        paymentMethod,
      };

      // TODO: Call your order creation API
      const response = await fetch('/api/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        throw new Error('Failed to create order');
      }

      const { data: order } = await response.json();

      // Handle payment based on selected method
      if (paymentMethod === "esewa") {
        initiateEsewaPayment(order.id, total);
      } else if (paymentMethod === "cash") {
        // Redirect to success page for COD
        window.location.href = `/order-success?orderId=${order.id}`;
      } else {
        // Handle other payment methods
        console.log('Processing payment with:', paymentMethod);
        window.location.href = `/order-success?orderId=${order.id}`;
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to process checkout. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Breadcrumb title={"Checkout"} pages={["checkout"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col lg:flex-row gap-7.5 xl:gap-11">
              {/* <!-- checkout left --> */}
              <div className="lg:max-w-[670px] w-full">
                {/* <!-- login box --> */}
                <Login />

                {/* <!-- billing details --> */}
                <Billing />

                {/* <!-- address box two --> */}
                <Shipping />

                {/* <!-- others note box --> */}
                <div className="bg-white shadow-1 rounded-[10px] p-4 sm:p-8.5 mt-7.5">
                  <div>
                    <label htmlFor="notes" className="block mb-2.5">
                      Other Notes (optional)
                    </label>

                    <textarea
                      name="notes"
                      id="notes"
                      rows={5}
                      placeholder="Notes about your order, e.g. speacial notes for delivery."
                      className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full p-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* // <!-- checkout right --> */}
              <div className="max-w-[455px] w-full">
                {/* <!-- order list box --> */}
                <div className="bg-white shadow-1 rounded-[10px]">
                  <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">
                    <h3 className="font-medium text-xl text-dark">
                      Your Order
                    </h3>
                  </div>

                  <div className="pt-2.5 pb-8.5 px-4 sm:px-8.5">
                    {/* <!-- title --> */}
                    <div className="flex items-center justify-between py-5 border-b border-gray-3">
                      <div>
                        <h4 className="font-medium text-dark">Product</h4>
                      </div>
                      <div>
                        <h4 className="font-medium text-dark text-right">
                          Subtotal
                        </h4>
                      </div>
                    </div>

                    {/* <!-- product items --> */}
                    {cartItems.length === 0 ? (
                      <div className="py-5 text-center text-gray-500">
                        Your cart is empty
                      </div>
                    ) : (
                      cartItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between py-5 border-b border-gray-3">
                          <div>
                            <p className="text-dark">
                              {item.title} {item.quantity > 1 && `x ${item.quantity}`}
                            </p>
                          </div>
                          <div>
                            <p className="text-dark text-right">
                              ${(Number(item.discountedPrice || item.price) * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))
                    )}

                    {/* <!-- subtotal --> */}
                    {cartItems.length > 0 && (
                      <div className="flex items-center justify-between py-5 border-b border-gray-3">
                        <div>
                          <p className="text-dark">Subtotal</p>
                        </div>
                        <div>
                          <p className="text-dark text-right">${subtotal.toFixed(2)}</p>
                        </div>
                      </div>
                    )}

                    {/* <!-- shipping fee --> */}
                    {cartItems.length > 0 && (
                      <div className="flex items-center justify-between py-5 border-b border-gray-3">
                        <div>
                          <p className="text-dark">Shipping Fee</p>
                        </div>
                        <div>
                          <p className="text-dark text-right">${shippingFee.toFixed(2)}</p>
                        </div>
                      </div>
                    )}

                    {/* <!-- discount --> */}
                    {discount > 0 && (
                      <div className="flex items-center justify-between py-5 border-b border-gray-3">
                        <div>
                          <p className="text-dark">Discount</p>
                        </div>
                        <div>
                          <p className="text-green-600 text-right">-${discount.toFixed(2)}</p>
                        </div>
                      </div>
                    )}

                    {/* <!-- total --> */}
                    {cartItems.length > 0 && (
                      <div className="flex items-center justify-between pt-5">
                        <div>
                          <p className="font-medium text-lg text-dark">Total</p>
                        </div>
                        <div>
                          <p className="font-medium text-lg text-dark text-right">
                            ${total.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* <!-- coupon box --> */}
                <Coupon onApplyCoupon={setDiscount} />

                {/* <!-- shipping box --> */}
                <ShippingMethod />

                {/* <!-- payment box --> */}
                <PaymentMethod 
                  selectedMethod={paymentMethod}
                  onMethodChange={setPaymentMethod}
                />

                {/* <!-- checkout button --> */}
                <button
                  type="submit"
                  disabled={cartItems.length === 0 || isProcessing}
                  className="w-full flex justify-center font-medium text-white bg-blue py-3 px-6 rounded-md ease-out duration-200 hover:bg-blue-dark mt-7.5 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isProcessing ? 'Processing...' : cartItems.length === 0 ? 'Cart is Empty' : 'Process to Checkout'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
};

export default Checkout;
