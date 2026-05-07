import React from "react";
import Image from "next/image";

const featureData = [
  {
    img: "/images/icons/icon-01.svg",
    title: "Free Shipping",
    description: "On orders over Rs 200",
  },
  {
    img: "/images/icons/icon-02.svg",
    title: "Easy Returns",
    description: "7-day return policy",
  },
  {
    img: "/images/icons/icon-03.svg",
    title: "Secure Payments",
    description: "100% protected checkout",
  },
  {
    img: "/images/icons/icon-04.svg",
    title: "24/7 Support",
    description: "Always here to help",
  },
];

const HeroFeature = () => {
  return (
    <div className="max-w-[1060px] w-full mx-auto px-4 sm:px-8 xl:px-0">
      <div className="mt-7 rounded-xl border border-gray-3 bg-white px-4 py-4 shadow-1 sm:px-6">
        {/* Trust feature icons */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:gap-5">
        {featureData.map((item, key) => (
          <div className="flex min-w-0 items-center gap-3" key={key}>
            <Image src={item.img} alt="" width={36} height={37} aria-hidden />
            <div>
              <h3 className="font-semibold text-sm sm:text-lg text-dark leading-tight">{item.title}</h3>
              <p className="text-xs sm:text-sm text-dark-4">{item.description}</p>
            </div>
          </div>
        ))}
      </div>

      </div>
    </div>
  );
};

export default HeroFeature;

