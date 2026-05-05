"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectCartItems, selectTotalPrice, removeAllItemsFromCart } from "@/redux/features/cart-slice";
import { syncCartFromServer, clearServerCart } from "@/lib/cart/sync-client";
import {
  DEFAULT_SHIPPING_FEE_RS,
  shippingFeeForCartLines,
  WAREHOUSE_FREE_DELIVERY_RADIUS_KM,
  type WarehouseCoords,
} from "@/lib/shipping/order-shipping";
import Breadcrumb from "../Common/Breadcrumb";
import Login from "./Login";
import Shipping from "./Shipping";
import ShippingMethod from "./ShippingMethod";
import PaymentMethod from "./PaymentMethod";
import Coupon from "./Coupon";
import Billing from "./Billing";

const Checkout = () => {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);

  useEffect(() => {
    syncCartFromServer(dispatch);
  }, [dispatch]);
  const cartTotal = useSelector(selectTotalPrice);

  /** Map pin from billing (preferred for delivery address). */
  const [mapDeliveryCoords, setMapDeliveryCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  /** Browser geolocation when the user allows it (fallback if map has no pin). */
  const [browserCoords, setBrowserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [warehouse, setWarehouse] = useState<WarehouseCoords | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/v1/cms/warehouse");
        const json = await res.json();
        if (!cancelled && json.success && json.data?.lat != null && json.data?.lng != null) {
          setWarehouse({ lat: Number(json.data.lat), lng: Number(json.data.lng) });
        }
      } catch {
        /* fallback: shippingFeeForCartLines uses SB_VISION_HQ */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBrowserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        /* denied or unavailable — checkout still works with map pin or no coords */
      },
      { enableHighAccuracy: false, maximumAge: 300_000, timeout: 12_000 }
    );
  }, []);

  const coordsForShipping =
    mapDeliveryCoords ??
    (browserCoords
      ? { latitude: browserCoords.lat, longitude: browserCoords.lng }
      : undefined);

  const shippingFee = useMemo(
    () =>
      shippingFeeForCartLines(
        cartItems.map((item) => ({
          productId: String(item.id),
          freeShipping: item.freeShipping === true,
        })),
        DEFAULT_SHIPPING_FEE_RS,
        coordsForShipping,
        warehouse ?? undefined
      ),
    [cartItems, coordsForShipping, warehouse]
  );
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState("esewa");
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cartTotal;
  const total = Math.max(0, subtotal + shippingFee - discount);

  const buildAddressFromForm = (form: HTMLFormElement) => {
    const get = (name: string) => (form.elements.namedItem(name) as HTMLInputElement)?.value?.trim() || "";
    const firstName = get("firstName");
    const lastName = get("lastName");
    const latRaw = get("latitude");
    const lngRaw = get("longitude");
    const latitude = latRaw ? parseFloat(latRaw) : undefined;
    const longitude = lngRaw ? parseFloat(lngRaw) : undefined;
    const coords =
      latitude != null &&
      longitude != null &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude)
        ? { latitude, longitude }
        : {};
    return {
      fullName: `${firstName} ${lastName}`.trim() || "Customer",
      phone: get("phone"),
      addressLine1: get("addressLine1") || get("address"),
      addressLine2: get("addressLine2") || undefined,
      city: get("city") || get("town"),
      state: get("state") || undefined,
      postalCode: get("postalCode"),
      country: get("country"),
      ...coords,
    };
  };

  const initiateEsewaPayment = async (orderId: string) => {
    const res = await fetch("/api/v1/payments/esewa/signed-form", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const json = await res.json();
    if (!json.success || !json.data?.action || !json.data?.fields) {
      throw new Error(json.message || "Failed to prepare eSewa payment");
    }
    const { action, fields } = json.data;
    const form = document.createElement("form");
    form.setAttribute("method", "POST");
    form.setAttribute("action", action);
    Object.entries(fields).forEach(([key, value]) => {
      const input = document.createElement("input");
      input.setAttribute("type", "hidden");
      input.setAttribute("name", key);
      input.setAttribute("value", String(value));
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const form = e.currentTarget;
    let billingAddress = buildAddressFromForm(form);
    let shippingAddress = buildAddressFromForm(form);
    if (
      (shippingAddress.latitude == null || shippingAddress.longitude == null) &&
      browserCoords
    ) {
      const fill = {
        latitude: browserCoords.lat,
        longitude: browserCoords.lng,
      };
      shippingAddress = { ...shippingAddress, ...fill };
      billingAddress = { ...billingAddress, ...fill };
    }

    const apiPaymentMethod = paymentMethod === "cod" ? "cod" : "esewa";

    setIsProcessing(true);

    try {
      const orderPayload = {
        items: cartItems.map((item) => ({
          productId: String(item.id),
          variantId: item.variantId ?? undefined,
          quantity: item.quantity,
        })),
        shippingAddress,
        billingAddress,
        paymentMethod: apiPaymentMethod,
        shippingCost: shippingFeeForCartLines(
          cartItems.map((item) => ({
            productId: String(item.id),
            freeShipping: item.freeShipping === true,
          })),
          DEFAULT_SHIPPING_FEE_RS,
          shippingAddress.latitude != null && shippingAddress.longitude != null
            ? { latitude: shippingAddress.latitude, longitude: shippingAddress.longitude }
            : undefined,
          warehouse ?? undefined
        ),
        couponCode: couponCode || undefined,
        notes: (form.elements.namedItem("notes") as HTMLTextAreaElement)?.value?.trim() || undefined,
      };

      const response = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(orderPayload),
      });

      if (response.status === 401) {
        window.location.href = "/signin?callbackUrl=/checkout";
        return;
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to create order");
      }

      const order = result.data;
      const orderId = order?.id;

      if (!orderId) {
        throw new Error("Order created but no order ID returned");
      }

      await clearServerCart();
      dispatch(removeAllItemsFromCart());
      if (apiPaymentMethod === "esewa") {
        await initiateEsewaPayment(orderId);
      } else {
        // COD (and any non-eSewa): order created; show confirmation
        window.location.href = `/order-success?orderId=${encodeURIComponent(orderId)}`;
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert(error instanceof Error ? error.message : "Failed to process checkout. Please try again.");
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
              <div className="lg:max-w-[670px] w-full">
                <Login />
                <Billing onDeliveryCoordinatesChange={setMapDeliveryCoords} />
                <Shipping />
                <div className="bg-white shadow-1 rounded-[10px] p-4 sm:p-8.5 mt-7.5">
                  <div>
                    <label htmlFor="notes" className="block mb-2.5">
                      Other Notes (optional)
                    </label>
                    <textarea
                      name="notes"
                      id="notes"
                      rows={5}
                      placeholder="Notes about your order, e.g. special notes for delivery."
                      className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full p-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                    />
                  </div>
                </div>
              </div>

              <div className="max-w-[455px] w-full">
                <div className="bg-white shadow-1 rounded-[10px]">
                  <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">
                    <h3 className="font-medium text-xl text-dark">Your Order</h3>
                  </div>

                  <div className="pt-2.5 pb-8.5 px-4 sm:px-8.5">
                    <div className="flex items-center justify-between py-5 border-b border-gray-3">
                      <div>
                        <h4 className="font-medium text-dark">Product</h4>
                      </div>
                      <div>
                        <h4 className="font-medium text-dark text-right">Subtotal</h4>
                      </div>
                    </div>

                    {cartItems.length === 0 ? (
                      <div className="py-5 text-center text-gray-500">Your cart is empty</div>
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
                              Rs {(Number(item.discountedPrice || item.price) * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))
                    )}

                    {cartItems.length > 0 && (
                      <>
                        <div className="flex items-center justify-between py-5 border-b border-gray-3">
                          <div>
                            <p className="text-dark">Subtotal</p>
                          </div>
                          <div>
                            <p className="text-dark text-right">Rs {subtotal.toFixed(2)}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between py-5 border-b border-gray-3">
                          <div>
                            <p className="text-dark">Shipping Fee</p>
                            {cartItems.length > 0 &&
                              cartItems.every((i) => i.freeShipping === true) &&
                              coordsForShipping && (
                                <p className="text-xs text-dark-4 mt-1 max-w-[280px]">
                                  Free-shipping items: no delivery fee within {WAREHOUSE_FREE_DELIVERY_RADIUS_KM}{" "}
                                  km of our store when we have your location.
                                </p>
                              )}
                          </div>
                          <div>
                            <p className="text-dark text-right">
                              {shippingFee === 0 ? "Free" : `Rs ${shippingFee.toFixed(2)}`}
                            </p>
                          </div>
                        </div>
                        {discount > 0 && (
                          <div className="flex items-center justify-between py-5 border-b border-gray-3">
                            <div>
                              <p className="text-dark">Discount</p>
                            </div>
                            <div>
                              <p className="text-green-600 text-right">-Rs {discount.toFixed(2)}</p>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center justify-between pt-5">
                          <div>
                            <p className="font-medium text-lg text-dark">Total</p>
                          </div>
                          <div>
                            <p className="font-medium text-lg text-dark text-right">Rs {total.toFixed(2)}</p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <Coupon
                  subtotal={subtotal}
                  onApplyCoupon={setDiscount}
                  onCouponCodeChange={setCouponCode}
                />
                <ShippingMethod shippingFeeRs={shippingFee} />
                <PaymentMethod selectedMethod={paymentMethod} onMethodChange={setPaymentMethod} />

                <button
                  type="submit"
                  disabled={cartItems.length === 0 || isProcessing}
                  className="w-full flex justify-center font-medium text-white bg-blue py-3 px-6 rounded-md ease-out duration-200 hover:bg-blue-dark mt-7.5 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isProcessing
                    ? "Processing..."
                    : cartItems.length === 0
                    ? "Cart is Empty"
                    : "Place Order"}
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
