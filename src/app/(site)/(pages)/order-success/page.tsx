import React from "react";
import OrderSuccess from "@/components/Orders/OrderSuccess";
import type { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Order confirmed",
  description: pageDescriptions.orderSuccess,
};

export default function OrderSuccessPage() {
  return (
    <main>
      <OrderSuccess />
    </main>
  );
}
