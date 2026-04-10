import type { Metadata } from "next";
import ShopDetails from "@/components/ShopDetails";
import { getProductBySlug } from "@/lib/services/product.service";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const p = await getProductBySlug(slug);
    if (!p || p.status !== "published") {
      return { title: "Product not found" };
    }
    return {
      title: p.metaTitle || p.title,
      description: p.metaDescription || p.shortDescription || undefined,
    };
  } catch {
    return { title: "Product" };
  }
}

export default async function ProductBySlugPage({ params }: Props) {
  const { slug } = await params;
  return <ShopDetails slug={slug} />;
}
