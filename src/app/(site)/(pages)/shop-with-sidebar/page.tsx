export const dynamic = "force-dynamic";

import React from "react";
import ShopWithSidebar from "@/components/ShopWithSidebar";

import type { Metadata } from "next";
import { prisma } from "@/lib/db/client";
import { pageDescriptions, SITE_NAME } from "@/lib/site-metadata";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function shopCanonical(sp: {
  category?: string;
  search?: string;
  categoryTitle?: string;
}): string {
  const base = `${getSiteOrigin()}/shop-with-sidebar`;
  const q = new URLSearchParams();
  if (sp.search?.trim()) q.set("search", sp.search.trim());
  if (sp.category?.trim()) q.set("category", sp.category.trim());
  if (sp.categoryTitle?.trim()) q.set("categoryTitle", sp.categoryTitle.trim());
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}

async function resolveCategoryLabel(categoryParam: string): Promise<string> {
  const raw = categoryParam.trim();
  if (!raw) return "Products";
  try {
    if (isUuid(raw)) {
      const row = await prisma.category.findUnique({
        where: { id: raw },
        select: { name: true },
      });
      return row?.name?.trim() || "Products";
    }
    const row = await prisma.category.findFirst({
      where: { slug: { equals: raw, mode: "insensitive" } },
      select: { name: true },
    });
    return row?.name?.trim() || raw.replace(/-/g, " ");
  } catch {
    return raw.replace(/-/g, " ");
  }
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; categoryTitle?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const canonical = shopCanonical(sp);
  const ogImage = toAbsoluteUrl("/logo.png");
  const search = sp.search?.trim();

  if (search) {
    const title = `${search} — Shop Nepal`;
    const description = `Find “${search}” among phones, accessories, and gadgets at SB Vision Nepal. ${pageDescriptions.shop}`;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        title: `${title} | ${SITE_NAME}`,
        description,
        url: canonical,
        images: ogImage ? [{ url: ogImage, alt: SITE_NAME }] : [],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ogImage ? [ogImage] : [],
      },
    };
  }

  const cat = sp.category?.trim();
  if (cat) {
    const label = await resolveCategoryLabel(cat);
    const title = `${label} — Buy online Nepal`;
    const description = `Shop ${label} in Nepal at SB Vision. Genuine products, NPR pricing, and delivery where our partners service. ${pageDescriptions.shop}`;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        title: `${label} | ${SITE_NAME}`,
        description,
        url: canonical,
        images: ogImage ? [{ url: ogImage, alt: SITE_NAME }] : [],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ogImage ? [ogImage] : [],
      },
    };
  }

  const categoryTitle = sp.categoryTitle?.trim();
  if (categoryTitle) {
    const title = `${categoryTitle} — Buy online Nepal`;
    const description = `Browse ${categoryTitle} at SB Vision Nepal. ${pageDescriptions.shop}`;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        title: `${categoryTitle} | ${SITE_NAME}`,
        description,
        url: canonical,
        images: ogImage ? [{ url: ogImage, alt: SITE_NAME }] : [],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ogImage ? [ogImage] : [],
      },
    };
  }

  const title = "Shop";
  const description = pageDescriptions.shop;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `Shop | ${SITE_NAME}`,
      description,
      url: canonical,
      images: ogImage ? [{ url: ogImage, alt: SITE_NAME }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `Shop | ${SITE_NAME}`,
      description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

const ShopWithSidebarPage = () => {
  return (
    <main>
      <ShopWithSidebar />
    </main>
  );
};

export default ShopWithSidebarPage;
