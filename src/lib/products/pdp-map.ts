/** Map API / Prisma-shaped product to ShopDetails view model */

type ApiImage = { imageUrl: string; altText?: string | null; isPrimary?: boolean };
type ApiVariant = {
  id: string;
  name: string;
  sku: string;
  price: unknown;
  discountedPrice?: unknown | null;
  stockQuantity: number;
  isDefault?: boolean;
  attributes?: Record<string, unknown> | null;
};

export type PdpProduct = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  shortDescription?: string | null;
  brand?: string | null;
  /** Product-level flag: no delivery fee when cart is all free-shipping items */
  freeShipping?: boolean;
  price: number;
  discountedPrice?: number | null;
  stockQuantity: number;
  imgs: { thumbnails: string[]; previews: string[] };
  images: ApiImage[];
  variants: ApiVariant[];
  category?: { name?: string } | null;
};

export function mapApiProductToPdp(data: Record<string, unknown>): PdpProduct {
  const images = (data.images as ApiImage[]) || [];
  const urls = images.map((i) => i.imageUrl).filter(Boolean);
  const variants = (data.variants as ApiVariant[]) || [];
  return {
    id: String(data.id),
    title: String(data.title || ""),
    slug: String(data.slug || ""),
    description: (data.description as string) || null,
    shortDescription: (data.short_description as string) || (data.shortDescription as string) || null,
    brand: (data.brand as string) || null,
    price: Number(data.price ?? 0),
    discountedPrice:
      data.discountedPrice != null || data.discounted_price != null
        ? Number(data.discountedPrice ?? data.discounted_price)
        : null,
    stockQuantity: Number(data.stockQuantity ?? data.stock_quantity ?? 0),
    freeShipping:
      data.freeShipping === true || data.free_shipping === true,
    imgs: { thumbnails: urls.length ? urls : ["/images/products/placeholder.png"], previews: urls.length ? urls : ["/images/products/placeholder.png"] },
    images,
    variants,
    category: (data.category as PdpProduct["category"]) || null,
  };
}
