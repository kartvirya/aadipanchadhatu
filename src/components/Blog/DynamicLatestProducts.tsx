"use client";

import React, { useEffect, useState } from "react";
import LatestProducts from "./LatestProducts";

export default function DynamicLatestProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/v1/products?limit=8&sortBy=createdAt&sortOrder=desc");
        const data = await res.json();
        if (data.success && data.data) {
          setProducts(Array.isArray(data.data) ? data.data : []);
        }
      } catch (err) {
        console.error("Failed to fetch latest products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="shadow-1 bg-white rounded-xl mt-7.5">
        <div className="px-4 sm:px-6 py-4.5 border-b border-gray-3">
          <h2 className="font-medium text-lg text-dark">Latest Products</h2>
        </div>
        <div className="p-4 sm:p-6">
          <div className="animate-pulse space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-6">
                <div className="w-[90px] h-[90px] bg-gray-200 rounded-[10px]" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return <LatestProducts products={products} />;
}
