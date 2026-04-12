import React from "react";
import Image from "next/image";
import Link from "next/link";
import ProductImageWatermark from "@/components/Common/ProductImageWatermark";

const LatestProducts = ({ products }) => {
  return (
    <div className="shadow-1 bg-white rounded-xl mt-7.5">
      <div className="px-4 sm:px-6 py-4.5 border-b border-gray-3">
        <h2 className="font-medium text-lg text-dark">Latest Products</h2>
      </div>

      <div className="p-4 sm:p-6">
        <div className="flex flex-col gap-6">
          {/* <!-- product item --> */}
          {products.slice(0, 3).map((product, key) => {
            const imgUrl = product.images?.[0]?.imageUrl || product.imgs?.thumbnails?.[0] || "/images/products/placeholder.png";
            const productPathKey = product.slug || product.id;
            const productUrl = productPathKey
              ? `/shop-details/${productPathKey}`
              : "/shop-with-sidebar";
            return (
              <div className="flex items-center gap-6" key={product.id || key}>
                <div className="relative flex items-center justify-center rounded-[10px] bg-gray-3 max-w-[90px] w-full h-22.5 overflow-hidden">
                  <Image src={imgUrl} alt={product.title || "product"} width={74} height={74} className="object-cover" />
                  <ProductImageWatermark size="xs" />
                </div>

                <div>
                  <h3 className="font-medium text-dark mb-1 ease-out duration-200 hover:text-blue">
                    <Link href={productUrl}> {product.title} </Link>
                  </h3>
                  <p className="text-custom-sm">Price: Rs {Number(product.discountedPrice ?? product.price ?? 0).toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LatestProducts;
