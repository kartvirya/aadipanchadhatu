import Home from "@/components/Home";
import { Metadata } from "next";
import { pageDescriptions, SITE_NAME } from "@/lib/site-metadata";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";

const homeTitle = `${SITE_NAME} — Shop online`;
const ogImage = toAbsoluteUrl("/logo.png");

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: pageDescriptions.home,
  alternates: { canonical: `${getSiteOrigin()}/` },
  openGraph: {
    title: homeTitle,
    description: pageDescriptions.home,
    url: `${getSiteOrigin()}/`,
    images: ogImage ? [{ url: ogImage, alt: SITE_NAME }] : [],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: pageDescriptions.home,
    images: ogImage ? [ogImage] : [],
  },
};

export default function HomePage() {
  return (
    <>
      <Home />
    </>
  );
}
