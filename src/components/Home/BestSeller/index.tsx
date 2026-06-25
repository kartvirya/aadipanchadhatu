"use client";
import React, { useEffect, useState } from "react";
import SingleItem from "./SingleItem";
import Link from "next/link";
import { fetchProducts } from "@/lib/api/client";

const BestSeller = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const response = await fetchProducts({
          limit: 6,
          sort: '-soldCount',
          inStock: true,
          hasPaidSales: true,
        });
        
        if (response.success && response.data && Array.isArray(response.data)) {
          setProducts(response.data);
        } else {
          console.error('Invalid response format:', response);
          setProducts([]);
        }
      } catch (error) {
        console.error('Failed to load best sellers:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  if (!loading && products.length === 0) {
    return null;
  }

  return (
    <section className="overflow-hidden">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* <!-- section title --> */}
        <div className="aadi-section-header mb-3">
          <div>
            <p className="aadi-section-eyebrow mb-2">Customer Favorites</p>
            <h2 className="aadi-section-title">Best Sellers</h2>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-7.5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-40 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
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
            href="/shop-without-sidebar"
            className="aadi-btn-outline"
          >
            View All
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BestSeller;
