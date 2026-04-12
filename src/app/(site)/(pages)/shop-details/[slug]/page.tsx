import type { Metadata } from "next";
import ShopDetails from "@/components/ShopDetails";
import { getProductBySlug } from "@/lib/services/product.service";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const canonical = `${getSiteOrigin()}/shop-details/${encodeURIComponent(slug)}`;

  try {
    const p = await getProductBySlug(slug);
    if (!p || p.status !== "published") {
      return {
        title: "Product not found",
        robots: { index: false, follow: true },
        alternates: { canonical },
      };
    }

    const title = p.metaTitle || p.title;
    const rawDesc = p.metaDescription || p.shortDescription || p.description || "";
    const description =
      typeof rawDesc === "string" && rawDesc.length > 160 ? `${rawDesc.slice(0, 157)}…` : rawDesc || undefined;

    const primary = p.images?.find((i) => i.isPrimary);
    const first = primary || p.images?.[0];
    const ogImage = first?.imageUrl ? toAbsoluteUrl(first.imageUrl) : undefined;

    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        title,
        description,
        type: "website",
        url: canonical,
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
  return <ShopDetails slug={slug} />;
}
