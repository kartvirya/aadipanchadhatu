import type { Metadata } from "next";
import SessionProviderWrapper from "@/components/providers/SessionProviderWrapper";
import DefaultJsonLd from "@/components/seo/DefaultJsonLd";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_SEO_TITLE_DEFAULT,
  SITE_SEO_TITLE_TEMPLATE,
} from "@/lib/site-metadata";
import { getMetadataBase, getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";
import "./css/euclid-circular-a-font.css";
import "./css/style.css";

const ogImage = toAbsoluteUrl("/logo.png");

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: SITE_SEO_TITLE_DEFAULT,
    template: SITE_SEO_TITLE_TEMPLATE,
  },
  description: SITE_DESCRIPTION,
  keywords: [...SITE_KEYWORDS],
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: getSiteOrigin() }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/sb-vision-favicon.png", type: "image/png" },
    ],
    apple: "/sb-vision-favicon.png",
    shortcut: "/sb-vision-favicon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_NP",
    url: getSiteOrigin(),
    siteName: SITE_NAME,
    title: SITE_SEO_TITLE_DEFAULT,
    description: SITE_DESCRIPTION,
    images: ogImage ? [{ url: ogImage, width: 512, height: 512, alt: `${SITE_NAME} Nepal` }] : [],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_SEO_TITLE_DEFAULT,
    description: SITE_DESCRIPTION,
    images: ogImage ? [ogImage] : [],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-NP" suppressHydrationWarning={true}>
      <body>
        <DefaultJsonLd />
        <SessionProviderWrapper>{children}</SessionProviderWrapper>
      </body>
    </html>
  );
}
