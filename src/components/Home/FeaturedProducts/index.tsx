"use client";
import React, { useEffect, useState } from "react";
import SingleItem from "../BestSeller/SingleItem";
import Link from "next/link";
import { fetchProducts } from "@/lib/api/client";

const FeaturedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const response = await fetchProducts({
          limit: 6,
          sort: "-createdAt",
          inStock: true,
          featuredProduct: true,
        });

        if (response.success && response.data && Array.isArray(response.data)) {
          setProducts(response.data);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Failed to load featured products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  if (!loading && products.length === 0) return null;

  return (
    <section className="overflow-hidden">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="aadi-section-header mb-3">
          <div>
            <p className="aadi-section-eyebrow mb-2">Handpicked</p>
            <h2 className="aadi-section-title">Featured Ornaments</h2>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-7.5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-40 rounded-lg mb-4" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-7.5">
            {products.map((item, key) => (
              <SingleItem item={item} key={key} />
            ))}
          </div>
        )}

        <div className="text-center mt-12.5">
          <Link
            href="/shop-with-sidebar"
            className="aadi-btn-outline"
          >
            View All
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
