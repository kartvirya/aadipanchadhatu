"use client";
import React, { useCallback, useEffect, useState } from "react";
import Breadcrumb from "../Common/Breadcrumb";
import SingleItem from "./SingleItem";
import { useSession } from "next-auth/react";
import Link from "next/link";

type WishRow = {
  id: string;
  productId: string;
  title: string;
  price: number;
  discountedPrice?: number | null;
  slug?: string;
  imageUrl?: string;
  stockQuantity?: number;
  lowStockThreshold?: number;
};

export const Wishlist = () => {
  const { data: session, status } = useSession();
  const [items, setItems] = useState<WishRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!session?.user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/v1/user/wishlist", { credentials: "include" });
      const json = await res.json();
      if (!json.success || !Array.isArray(json.data)) {
        setItems([]);
        return;
      }
      const mapped: WishRow[] = json.data.map((row: any) => {
        const p = row.product;
        const img =
          p?.images?.find((i: any) => i.isPrimary) || p?.images?.[0];
        return {
          id: row.id,
          productId: p?.id,
          title: p?.title ?? "Product",
          price: Number(p?.price ?? 0),
          discountedPrice: p?.discountedPrice != null ? Number(p.discountedPrice) : null,
          slug: p?.slug,
          imageUrl: img?.imageUrl,
          stockQuantity: p?.stockQuantity ?? 0,
          lowStockThreshold: p?.lowStockThreshold ?? 0,
        };
      });
      setItems(mapped);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [session?.user]);

  useEffect(() => {
    load();
  }, [load]);

  if (status === "loading" || loading) {
    return (
      <>
        <Breadcrumb title={"Wishlist"} pages={["Wishlist"]} />
        <section className="overflow-hidden py-20 bg-gray-2">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
            <p className="text-dark-2">Loading wishlist…</p>
          </div>
        </section>
      </>
    );
  }

  if (!session?.user) {
    return (
      <>
        <Breadcrumb title={"Wishlist"} pages={["Wishlist"]} />
        <section className="overflow-hidden py-20 bg-gray-2">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 text-center">
            <p className="text-dark mb-4">Sign in to view your wishlist.</p>
            <Link
              href="/signin"
              className="inline-flex font-medium text-white bg-blue py-3 px-6 rounded-md hover:bg-blue-dark"
            >
              Sign in
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Breadcrumb title={"Wishlist"} pages={["Wishlist"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex flex-wrap items-center justify-between gap-5 mb-7.5">
            <h2 className="font-medium text-dark text-2xl">Your Wishlist</h2>
          </div>

          <div className="bg-white rounded-[10px] shadow-1">
            <div className="w-full overflow-x-auto">
              <div className="min-w-[1170px]">
                <div className="flex items-center py-5.5 px-10">
                  <div className="min-w-[83px]"></div>
                  <div className="min-w-[387px]">
                    <p className="text-dark">Product</p>
                  </div>
                  <div className="min-w-[205px]">
                    <p className="text-dark">Unit Price</p>
                  </div>
                  <div className="min-w-[265px]">
                    <p className="text-dark">Stock Status</p>
                  </div>
                  <div className="min-w-[150px]">
                    <p className="text-dark text-right">Action</p>
                  </div>
                </div>

                {items.length === 0 ? (
                  <div className="py-12 text-center text-dark-2">
                    Your wishlist is empty.{" "}
                    <Link href="/shop-with-sidebar" className="text-blue">
                      Browse shop
                    </Link>
                  </div>
                ) : (
                  items.map((item) => (
                    <SingleItem
                      key={item.id}
                      item={item}
                      onRemoved={() =>
                        setItems((prev) => prev.filter((x) => x.id !== item.id))
                      }
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

