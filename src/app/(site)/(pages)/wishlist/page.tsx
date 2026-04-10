import React from "react";
import { Wishlist } from "@/components/Wishlist";
import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Wishlist",
  description: pageDescriptions.wishlist,
};

const WishlistPage = () => {
  return (
    <main>
      <Wishlist />
    </main>
  );
};

export default WishlistPage;
