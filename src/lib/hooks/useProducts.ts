"use client";
import { useState, useEffect } from "react";

export interface Product {
  id: string;
  sku: string;
  title: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  discountedPrice?: number;
  stockQuantity: number;
  status: string;
  images: Array<{
    id: string;
    imageUrl: string;
    altText?: string;
    isPrimary: boolean;
  }>;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
}

export function useProducts(filters?: {
  categoryId?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (filters?.categoryId) params.append("categoryId", filters.categoryId);
        if (filters?.search) params.append("search", filters.search);
        if (filters?.page) params.append("page", String(filters.page));
        if (filters?.limit) params.append("limit", String(filters.limit));

        const response = await fetch(`/api/v1/products?${params.toString()}`);
        const data = await response.json();

        if (data.success) {
          setProducts(data.data.data);
        } else {
          setError(data.message || "Failed to fetch products");
        }
      } catch (err: any) {
        setError(err.message || "Failed to fetch products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [filters?.categoryId, filters?.search, filters?.page, filters?.limit]);

  return { products, loading, error };
}
