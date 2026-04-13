import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db/client";

const LOCAL_SITEMAP_FALLBACK = "http://localhost:3000";
const PRODUCTION_SITEMAP_ORIGIN = "https://sbvision.com.np";

function normalizeSitemapOrigin(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return LOCAL_SITEMAP_FALLBACK;
  const noTrailingSlash = trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
  if (/^https?:\/\//i.test(noTrailingSlash)) {
    return noTrailingSlash;
  }
  return `https://${noTrailingSlash}`;
}

/** Local/dev uses NEXT_PUBLIC_APP_URL or localhost; production builds use the live domain. */
function getSitemapBaseUrl(): string {
  if (process.env.NODE_ENV === "production") {
    return PRODUCTION_SITEMAP_ORIGIN;
  }
  return normalizeSitemapOrigin(
    process.env.NEXT_PUBLIC_APP_URL?.trim() || LOCAL_SITEMAP_FALLBACK,
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSitemapBaseUrl();

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/shop-with-sidebar`, lastModified: new Date(), changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
    { url: `${baseUrl}/faq`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.65 },
    { url: `${baseUrl}/blogs/blog-grid`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/privacy-policy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/terms-of-use`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/refund-policy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/shop-without-sidebar`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.5 },
  ];

  try {
    const [products, blogs] = await Promise.all([
      prisma.product.findMany({
        where: { status: "published" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blog.findMany({
        where: { status: "published" },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const productUrls: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${baseUrl}/shop-details/${encodeURIComponent(p.slug)}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    const blogUrls: MetadataRoute.Sitemap = blogs.map((b) => ({
      url: `${baseUrl}/blogs/${encodeURIComponent(b.slug)}`,
      lastModified: b.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    return [...staticPages, ...productUrls, ...blogUrls];
  } catch {
    return staticPages;
  }
}
