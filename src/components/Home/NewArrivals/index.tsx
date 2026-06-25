"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import ProductItem from "@/components/Common/ProductItem";
import { fetchProducts } from "@/lib/api/client";

const NewArrival = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const response = await fetchProducts({
          limit: 8,
          sort: '-createdAt',
          inStock: true,
          dateFrom: weekAgo.toISOString(),
        });

        if (response.success && response.data && Array.isArray(response.data) && response.data.length > 0) {
          setProducts(response.data);
        } else {
          const fallbackResponse = await fetchProducts({
            limit: 10,
            sort: "-createdAt",
            inStock: true,
          });

          if (
            fallbackResponse.success &&
            fallbackResponse.data &&
            Array.isArray(fallbackResponse.data)
          ) {
            setProducts(fallbackResponse.data);
          } else {
            setProducts([]);
          }
        }
      } catch (error) {
        console.error('Failed to load new arrivals:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  return (
    <section className="overflow-hidden pt-15">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* <!-- section title --> */}
        <div className="aadi-section-header">
          <div>
            <p className="aadi-section-eyebrow mb-2">Freshly Crafted</p>
            <h2 className="aadi-section-title">New Arrivals</h2>
          </div>

          <Link href="/shop-with-sidebar" className="aadi-btn-outline shrink-0">
            View All
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-3 sm:gap-x-7.5 gap-y-4 sm:gap-y-9">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-64 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-3 sm:gap-x-7.5 gap-y-4 sm:gap-y-9">
            {products.map((item, key) => (
              <ProductItem item={item} key={key} />
            ))}
          </div>
        )}

        {!loading && products.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No products available at the moment.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default NewArrival;
