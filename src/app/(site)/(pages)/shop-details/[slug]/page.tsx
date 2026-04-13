import type { Metadata } from "next";
import ShopDetails from "@/components/ShopDetails";
import ProductJsonLd from "@/components/seo/ProductJsonLd";
import PdpFaqJsonLd from "@/components/seo/PdpFaqJsonLd";
import PdpFaqSection from "@/components/seo/PdpFaqSection";
import { getCachedPublishedProductBySlug } from "@/lib/seo/cached-product";
import { buildPdpFaqs } from "@/lib/seo/pdp-faq";
import { getApprovedProductReviewStats } from "@/lib/seo/review-stats";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";

type Props = { params: Promise<{ slug: string }> };

function clampMetaDescription(raw: string, max = 160): string {
  const t = raw.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

function formatNpr(amount: number): string {
  if (!Number.isFinite(amount)) return "";
  return amount.toLocaleString("en-NP", { maximumFractionDigits: 0 });
}

function displayListPrice(p: { price: unknown; discountedPrice: unknown | null }): number {
  const list = Number(p.price);
  const disc = p.discountedPrice != null ? Number(p.discountedPrice) : NaN;
  if (!Number.isNaN(disc) && disc < list && disc >= 0) return disc;
  return list;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const canonical = `${getSiteOrigin()}/shop-details/${encodeURIComponent(slug)}`;

  try {
    const p = await getCachedPublishedProductBySlug(slug);
    if (!p) {
      return {
        title: "Product not found",
        robots: { index: false, follow: true },
        alternates: { canonical },
      };
    }

    const price = displayListPrice(p);
    const priceLabel = formatNpr(price);
    const short =
      (typeof p.shortDescription === "string" && p.shortDescription.trim()) ||
      (typeof p.description === "string" && p.description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()) ||
      "";

    const generatedTitle = `${p.title} Price in Nepal | SB Vision`;
    const title = p.metaTitle?.trim() || generatedTitle;

    const generatedDesc = clampMetaDescription(
      `Buy ${p.title} in Nepal${priceLabel ? ` at NPR ${priceLabel}` : ""}. Genuine product, fast delivery in Kathmandu.${short ? ` ${short}` : ""}`,
    );
    const rawMeta = p.metaDescription?.trim() || p.shortDescription?.trim() || "";
    const description =
      rawMeta.length > 0 ? clampMetaDescription(rawMeta) : generatedDesc;

    const primary = p.images?.find((i) => i.isPrimary);
    const first = primary || p.images?.[0];
    const ogImage = first?.imageUrl ? toAbsoluteUrl(first.imageUrl) : undefined;

    const keywordParts = [
      p.title,
      p.brand,
      p.category?.name,
      "Nepal",
      "Kathmandu",
      "SB Vision",
      "NPR",
    ].filter((x): x is string => Boolean(x && String(x).trim()));

    return {
      title,
      description,
      keywords: keywordParts,
      alternates: { canonical },
      openGraph: {
        title: p.metaTitle?.trim() || `${p.title} — NPR ${priceLabel || "SB Vision"}`,
        description,
        type: "website",
        url: canonical,
        locale: "en_NP",
        images: ogImage ? [{ url: ogImage, alt: first?.altText || p.title }] : [],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ogImage ? [ogImage] : [],
      },
    };
  } catch {
    return {
      title: "Product",
      robots: { index: false, follow: true },
      alternates: { canonical },
    };
  }
}

export default async function ProductBySlugPage({ params }: Props) {
  const { slug } = await params;
  const product = await getCachedPublishedProductBySlug(slug);
  const reviewStats = product ? await getApprovedProductReviewStats(product.id) : null;
  const faqs = product ? buildPdpFaqs(product) : [];

  return (
    <>
      {product ? <ProductJsonLd product={product} reviewStats={reviewStats} /> : null}
      {product ? <PdpFaqJsonLd faqs={faqs} /> : null}
      <ShopDetails slug={slug} />
      {product ? <PdpFaqSection faqs={faqs} /> : null}
    </>
  );
}
