import React from "react";
import Link from "next/link";
import OrderSuccess from "@/components/Orders/OrderSuccess";

export const metadata = {
  title: "Order Success | SB Vision E-Commerce",
  description: "Your order has been placed successfully",
};

export default function OrderSuccessPage() {
  return (
    <main>
      <OrderSuccess />
    </main>
  );
}
