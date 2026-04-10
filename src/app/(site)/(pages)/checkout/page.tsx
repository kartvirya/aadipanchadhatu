import React from "react";
import Checkout from "@/components/Checkout";

import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Checkout",
  description: pageDescriptions.checkout,
};

const CheckoutPage = () => {
  return (
    <main>
      <Checkout />
    </main>
  );
};

export default CheckoutPage;
