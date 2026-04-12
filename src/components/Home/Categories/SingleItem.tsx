import { Category } from "@/types/category";
import React from "react";
import Image from "next/image";
import Link from "next/link";

const SingleItem = ({ item }: { item: Category }) => {
  return (
    <Link
      href={`/shop-with-sidebar?categoryTitle=${encodeURIComponent(item.title)}`}
      className="group flex flex-col items-center"
    >
      {/* Circle container */}
      <div className="w-32 h-32 rounded-full bg-[#F2F3F8] flex items-center justify-center overflow-hidden mb-4">
        {/* Image fills the circle */}
        <Image
          src={item.img}
          alt={item.title}
          width={256}
          height={256}
          quality={90}
          sizes="(max-width: 768px) 96px, 128px"
          unoptimized={item.img.startsWith("/api/")}
          className="object-cover w-full h-full rounded-full"
        />
      </div>

      {/* Title with hover effect */}
      <div className="flex justify-center">
        <h3 className="inline-block font-medium text-center text-dark bg-gradient-to-r from-blue to-blue bg-[length:0px_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 hover:bg-[length:100%_3px] group-hover:bg-[length:100%_1px] group-hover:text-blue">
          {item.title}
        </h3>
      </div>
    </Link>
  );
};

export default SingleItem;
