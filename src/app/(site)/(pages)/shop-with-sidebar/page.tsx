import React from "react";
import ShopWithSidebar from "@/components/ShopWithSidebar";

import { Metadata } from "next";
import { pageDescriptions, SITE_NAME } from "@/lib/site-metadata";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";

const canonical = `${getSiteOrigin()}/shop-with-sidebar`;
const ogImage = toAbsoluteUrl("/logo.png");

export const metadata: Metadata = {
  title: "Shop",
  description: pageDescriptions.shop,
  alternates: { canonical },
  openGraph: {
    title: `Shop | ${SITE_NAME}`,
    description: pageDescriptions.shop,
    url: canonical,
    images: ogImage ? [{ url: ogImage, alt: SITE_NAME }] : [],
  },
  twitter: {
    card: "summary_large_image",
    title: `Shop | ${SITE_NAME}`,
    description: pageDescriptions.shop,
    images: ogImage ? [ogImage] : [],
  },
};

const ShopWithSidebarPage = () => {
  return (
    <main>
      <ShopWithSidebar />
    </main>
  );
};

export default ShopWithSidebarPage;
