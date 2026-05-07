export type Product = {
  id: string;
  sku: string;
  title: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  discountedPrice?: number;
  stockQuantity: number;
  lowStockThreshold?: number;
  status: string;
  categoryId?: string;
  brand?: string;
  freeShipping?: boolean;
  featuredProduct?: boolean;
  weight?: number;
  dimensions?: any;
  metaTitle?: string;
  metaDescription?: string;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  images?: {
    id: string;
    productId: string;
    imageUrl: string;
    altText?: string;
    displayOrder: number;
    isPrimary: boolean;
  }[];
  /** Optional campaign label from ProductOffer (storefront). */
  offerBadge?: string | null;
  /** Approved reviews with a numeric rating (from list API). */
  reviewCount?: number;
  averageRating?: number | null;
  // Legacy: some clients used `reviews` as a count
  reviews?: number;
  imgs?: {
    thumbnails: string[];
    previews: string[];
  };
};
