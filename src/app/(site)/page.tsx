import Home from "@/components/Home";
import { Metadata } from "next";
import { pageDescriptions, SITE_NAME } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} — Shop online` },
  description: pageDescriptions.home,
};

export default function HomePage() {
  return (
    <>
      <Home />
    </>
  );
}
