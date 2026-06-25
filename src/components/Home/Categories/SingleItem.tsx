import { Category } from "@/types/category";
import React from "react";
import Image from "next/image";
import Link from "next/link";

const SingleItem = ({ item }: { item: Category }) => {
  return (
    <Link
      href={`/shop-with-sidebar?category=${encodeURIComponent(item.slug || item.title)}`}
      className="group flex flex-col items-center"
    >
      {/* Circle container */}
      <div className="w-32 h-32 rounded-full bg-surface-elevated border-2 border-gold/20 flex items-center justify-center overflow-hidden mb-4 transition-all duration-300 group-hover:border-gold/50 group-hover:shadow-gold">
        {/* Image fills the circle */}
        <Image
          src={item.img}
          alt={item.title}
          width={256}
          height={256}
          quality={90}
          sizes="(max-width: 768px) 96px, 128px"
          className="object-cover w-full h-full rounded-full"
        />
      </div>

      {/* Title with hover effect */}
      <div className="flex justify-center">
        <h3 className="inline-block font-medium text-center text-cream-muted bg-gradient-to-r from-gold to-gold bg-[length:0px_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 hover:bg-[length:100%_3px] group-hover:bg-[length:100%_1px] group-hover:text-gold">
          {item.title}
        </h3>
      </div>
    </Link>
  );
};

export default SingleItem;
