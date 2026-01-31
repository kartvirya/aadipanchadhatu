import { Category } from "@/types/category";
import React from "react";
import Image from "next/image";

const SingleItem = ({ item }: { item: Category }) => {
  return (
    <a href="#" className="group flex flex-col items-center">
      {/* Circle container */}
      <div className="w-32 h-32 rounded-full bg-[#F2F3F8] flex items-center justify-center overflow-hidden mb-4">
        {/* Image fills the circle */}
        <Image
          src={item.img}
          alt="Category"
          width={128} // match container size for better quality
          height={128}
          className="object-cover w-full h-full rounded-full"
        />
      </div>

      {/* Title with hover effect */}
      <div className="flex justify-center">
        <h3 className="inline-block font-medium text-center text-dark bg-gradient-to-r from-blue to-blue bg-[length:0px_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 hover:bg-[length:100%_3px] group-hover:bg-[length:100%_1px] group-hover:text-blue">
          {item.title}
        </h3>
      </div>
    </a>
  );
};

export default SingleItem;
