import type { Product, ProductImage, Category } from "@prisma/client";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";

type PdpProductForJsonLd = Product & {
  images: ProductImage[];
  category: Category | null;
};

export type ProductReviewStats = { averageRating: number; totalCount: number };

function availabilityFromStock(qty: number): string {
  return qty > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
}

export default function ProductJsonLd({
  product,
  reviewStats,
}: {
  product: PdpProductForJsonLd;
  reviewStats?: ProductReviewStats | null;
}) {
  const origin = getSiteOrigin();
  const path = `/shop-details/${encodeURIComponent(product.slug)}`;
  const canonical = `${origin}${path}`;

  const list = Number(product.price);
  const disc = product.discountedPrice != null ? Number(product.discountedPrice) : NaN;
  const displayPrice =
    !Number.isNaN(disc) && disc < list && disc >= 0 ? disc : list;
  const offerPrice = Number.isFinite(displayPrice)
    ? displayPrice
    : Number.isFinite(list)
      ? list
      : null;

  const images = product.images
    .map((i) => toAbsoluteUrl(i.imageUrl))
    .filter((u): u is string => Boolean(u));

  const description =
    product.shortDescription?.trim() ||
    product.description?.trim().replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() ||
    `${product.title} — available at ${origin}.`;

  const aggregateRating =
    reviewStats &&
    reviewStats.totalCount > 0 &&
    reviewStats.averageRating > 0
      ? {
          "@type": "AggregateRating",
          ratingValue: String(reviewStats.averageRating),
          reviewCount: reviewStats.totalCount,
          bestRating: "5",
          worstRating: "1",
        }
      : undefined;

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: description.slice(0, 5000),
    sku: product.sku,
    url: canonical,
    image: images.length ? images : undefined,
    brand: product.brand
      ? { "@type": "Brand", name: product.brand }
      : { "@type": "Brand", name: "SB Vision" },
    ...(aggregateRating ? { aggregateRating } : {}),
    offers: {
      "@type": "Offer",
      url: canonical,
      priceCurrency: "NPR",
      ...(offerPrice != null ? { price: String(offerPrice) } : {}),
      availability: availabilityFromStock(product.availableQuantity),
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "SB Vision" },
    },
  };

  const crumbs = [
    { name: "Home", item: `${origin}/` },
    { name: "Shop", item: `${origin}/shop-with-sidebar` },
    { name: product.title, item: canonical },
  ];

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.item,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbLd, productLd]) }}
    />
  );
}
