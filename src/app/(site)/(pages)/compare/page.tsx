"use client";

import React from "react";
import Breadcrumb from "@/components/Common/Breadcrumb";
import { useCompare } from "@/app/context/CompareContext";
import Image from "next/image";
import Link from "next/link";
import ProductImageWatermark from "@/components/Common/ProductImageWatermark";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { updateproductDetails } from "@/redux/features/product-details";

export default function ComparePage() {
  const { items, removeItem, clearAll } = useCompare();
  const dispatch = useDispatch<AppDispatch>();

  const handleProductClick = (item: (typeof items)[0]) => {
    dispatch(
      updateproductDetails({
        id: item.id,
        title: item.title,
        slug: item.slug,
        price: item.price,
        discountedPrice: item.discountedPrice,
        images: item.imageUrl ? [{ imageUrl: item.imageUrl }] : [],
        stockQuantity: item.stockQuantity ?? 0,
        brand: item.brand,
        shortDescription: item.shortDescription,
      })
    );
  };

  return (
    <>
      <Breadcrumb title="Compare" pages={["Compare"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex flex-wrap items-center justify-between gap-5 mb-7.5">
            <h2 className="font-medium text-dark text-2xl">Product Compare</h2>
            {items.length > 0 && (
              <button
                onClick={clearAll}
                className="text-blue hover:underline font-medium"
              >
                Clear All
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="bg-white rounded-[10px] shadow-1 p-12 text-center">
              <p className="text-dark-2 mb-4">No products to compare.</p>
              <Link
                href="/shop-with-sidebar"
                className="inline-flex font-medium text-white bg-blue py-3 px-7 rounded-md ease-out duration-200 hover:bg-blue-dark"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-[10px] shadow-1 overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-gray-3">
                    <th className="text-left py-5 px-4 w-[180px] font-medium text-dark">
                      Product
                    </th>
                    {items.map((item) => (
                      <th key={item.id} className="text-left py-5 px-4 min-w-[200px]">
                        <div className="flex flex-col items-center gap-2">
                          <div className="relative w-24 h-24 rounded-lg bg-gray-2 flex items-center justify-center overflow-hidden">
                            <Image
                              src={item.imageUrl || "/images/products/placeholder.png"}
                              alt={item.title}
                              width={96}
                              height={96}
                              className="object-contain"
                            />
                            <ProductImageWatermark size="xs" />
                          </div>
                          <Link
                            href={`/shop-details/${item.slug || item.id}`}
                            onClick={() => handleProductClick(item)}
                            className="font-medium text-dark hover:text-blue text-sm text-center line-clamp-2"
                          >
                            {item.title}
                          </Link>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-custom-sm text-red hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-3">
                    <td className="py-4 px-4 font-medium text-dark">Price</td>
                    {items.map((item) => (
                      <td key={item.id} className="py-4 px-4">
                        <span className="text-dark">
                          Rs{" "}
                          {Number(item.discountedPrice ?? item.price ?? 0).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                        {item.discountedPrice != null && (
                          <span className="line-through text-dark-2 ml-2 text-sm">
                            Rs{" "}
                            {Number(item.price ?? 0).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-gray-3">
                    <td className="py-4 px-4 font-medium text-dark">Brand</td>
                    {items.map((item) => (
                      <td key={item.id} className="py-4 px-4 text-dark-2">
                        {item.brand || "—"}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-gray-3">
                    <td className="py-4 px-4 font-medium text-dark">Availability</td>
                    {items.map((item) => (
                      <td key={item.id} className="py-4 px-4">
                        <span
                          className={
                            (item.stockQuantity ?? 0) > 0
                              ? "text-green"
                              : "text-red"
                          }
                        >
                          {(item.stockQuantity ?? 0) > 0
                            ? "In Stock"
                            : "Out of Stock"}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 px-4 font-medium text-dark">
                      Description
                    </td>
                    {items.map((item) => (
                      <td key={item.id} className="py-4 px-4 text-dark-2 text-sm">
                        {item.shortDescription
                          ? `${item.shortDescription.slice(0, 100)}${item.shortDescription.length > 100 ? "…" : ""}`
                          : "—"}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
