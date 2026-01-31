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
  // Legacy fields for compatibility
  reviews?: number;
  imgs?: {
    thumbnails: string[];
    previews: string[];
  };
};
