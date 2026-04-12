"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ProductItem from "@/components/Common/ProductItem";
import type { Product } from "@/types/product";

const FestiveOffers = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/v1/offers?limit=12");
        const json = await res.json();
        const raw = json?.data;
        const list = Array.isArray(raw)
          ? raw
          : raw && typeof raw === "object" && Array.isArray((raw as { data?: unknown }).data)
            ? (raw as { data: Product[] }).data
            : [];
        if (json.success) {
          setProducts(list);
        } else {
          setProducts([]);
        }
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (!loading && products.length === 0) {
    return null;
  }

  return (
    <section className="overflow-hidden bg-[#EFF7FF] pt-12 pb-15">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="mb-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="flex items-center gap-2.5 font-medium text-blue mb-1.5">
              <Image src="/images/icons/icon-07.svg" alt="" width={17} height={17} />
              Nepal New Year
            </span>
            <h2 className="font-semibold text-xl xl:text-heading-5 text-dark">Special offers</h2>
            <p className="text-dark-5 text-custom-sm mt-1 max-w-xl">
              Limited-time prices on selected products for the festive season.
            </p>
          </div>
          <Link
            href="/shop-with-sidebar"
            className="inline-flex font-medium text-custom-sm py-2.5 px-7 rounded-md border-gray-3 border bg-white text-dark ease-out duration-200 hover:bg-dark hover:text-white hover:border-transparent shrink-0"
          >
            Shop all
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7.5 gap-y-9">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white/80 h-64 rounded-lg mb-4" />
                <div className="h-4 bg-white/80 rounded w-3/4 mb-2" />
                <div className="h-4 bg-white/80 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7.5 gap-y-9">
            {products.map((item) => (
              <ProductItem item={item} key={item.id} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FestiveOffers;
