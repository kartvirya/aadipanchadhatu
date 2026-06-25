import type { Metadata } from "next";
import ProductFeed from "@/components/Discover/ProductFeed";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Discover",
  description: pageDescriptions.discover,
};

export default function DiscoverPage() {
  return <ProductFeed />;
}
