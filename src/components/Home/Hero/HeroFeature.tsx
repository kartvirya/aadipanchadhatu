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
      {/* Trust feature icons */}
      <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-6 xl:gap-12.5">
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

      {/* Trust badges */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
        <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 shadow-1 border border-gray-2">
          <svg className="text-green-500 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          <span className="text-xs sm:text-sm font-semibold text-dark">Verified Store</span>
        </div>
        <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 shadow-1 border border-gray-2">
          <svg className="text-blue shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
          <span className="text-xs sm:text-sm font-semibold text-dark">SSL Secured</span>
        </div>
        <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 shadow-1 border border-gray-2">
          <svg className="text-orange-500 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
          </svg>
          <span className="text-xs sm:text-sm font-semibold text-dark">4.8★ Rated</span>
        </div>
        <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 shadow-1 border border-gray-2">
          <svg className="text-purple-500 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          <span className="text-xs sm:text-sm font-semibold text-dark">5,000+ Customers</span>
        </div>
      </div>

      {/* Payment methods */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-4 pb-2">
        <span className="text-xs text-dark-4 font-medium mr-1">We accept:</span>
        <span className="bg-white border border-gray-2 rounded px-2.5 py-1 text-xs font-bold text-dark shadow-1">eSewa</span>
        <span className="bg-white border border-gray-2 rounded px-2.5 py-1 text-xs font-bold text-dark shadow-1">Khalti</span>
        <span className="bg-white border border-gray-2 rounded px-2.5 py-1 text-xs font-bold text-dark shadow-1">Cash on Delivery</span>
        <span className="bg-white border border-gray-2 rounded px-2.5 py-1 text-xs font-bold text-dark shadow-1">Bank Transfer</span>
      </div>
    </div>
  );
};

export default HeroFeature;

