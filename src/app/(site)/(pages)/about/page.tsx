export const dynamic = "force-dynamic";

import AboutLocalBusinessJsonLd from "@/components/About/AboutLocalBusinessJsonLd";
import AboutSbvisionContent from "@/components/About/AboutSbvisionContent";
import Breadcrumb from "@/components/Common/Breadcrumb";
import { loadAboutOverrides } from "@/lib/cms/about-overrides-db";
import { prisma } from "@/lib/db/client";
import { pageDescriptions } from "@/lib/site-metadata";
import { DM_Sans, Playfair_Display } from "next/font/google";
import type { Metadata } from "next";

import "@/app/css/about-sbvision-page.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-asv-serif",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-asv-sans",
});

export const metadata: Metadata = {
  title: "About Us",
  description: pageDescriptions.about,
  keywords: [
    "SB Vision Nepal",
    "mobile accessories Kathmandu",
    "phone covers Nepal",
    "genuine mobile accessories",
    "SB Vision Bishalnagar",
    "online mobile shop Nepal",
  ],
  openGraph: {
    title: "About SB Vision – A Family Legacy of Trust & Resilience in Nepal",
    description:
      "From a small electronics repair shop in 1991 to Nepal's trusted mobile accessories destination — the SB Vision story of family, resilience, and honest service.",
    type: "website",
  },
};

export default async function AboutPage() {
  const overrides = await loadAboutOverrides(prisma);
  return (
    <main>
      <AboutLocalBusinessJsonLd />
      <Breadcrumb title="About Us" pages={["about"]} />
      <div className={`${playfair.variable} ${dmSans.variable} asv-root`}>
        <AboutSbvisionContent overrides={overrides} />
      </div>
    </main>
  );
}
