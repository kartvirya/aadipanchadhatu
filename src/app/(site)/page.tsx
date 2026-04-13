import Home from "@/components/Home";
import { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_SEO_TITLE_DEFAULT } from "@/lib/site-metadata";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";

const ogImage = toAbsoluteUrl("/logo.png");

export const metadata: Metadata = {
  title: { absolute: SITE_SEO_TITLE_DEFAULT },
  description: SITE_DESCRIPTION,
  keywords: [...SITE_KEYWORDS],
  alternates: { canonical: `${getSiteOrigin()}/` },
  openGraph: {
    title: SITE_SEO_TITLE_DEFAULT,
    description: SITE_DESCRIPTION,
    url: `${getSiteOrigin()}/`,
    locale: "en_NP",
    images: ogImage ? [{ url: ogImage, width: 512, height: 512, alt: `${SITE_NAME} Nepal` }] : [],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_SEO_TITLE_DEFAULT,
    description: SITE_DESCRIPTION,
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
