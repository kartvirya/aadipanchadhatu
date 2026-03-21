"use client";

import React, { useEffect, useState } from "react";
import ProductItem from "@/components/Common/ProductItem";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { useCallback, useRef } from "react";
import "swiper/css/navigation";
import "swiper/css";

interface RecentlyViewedWidgetProps {
  title?: string;
  subtitle?: string;
  limit?: number;
  className?: string;
  showFallback?: boolean;
}

export default function RecentlyViewedWidget({ 
  title = "Recently Viewed",
  subtitle = "Products You've Viewed",
  limit = 8,
  className = "",
  showFallback = true
}: RecentlyViewedWidgetProps) {
  const sliderRef = useRef(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRecentlyViewed, setIsRecentlyViewed] = useState(false);

  useEffect(() => {
    const fetchRecentlyViewed = async () => {
      try {
        // Try to fetch user's recently viewed products
        const res = await fetch("/api/v1/user/recently-viewed");
        const data = await res.json();
        
        if (data.success && data.data && data.data.length > 0) {
          // Extract products from recently viewed items
          const recentlyViewedProducts = data.data
            .filter((item: any) => item.product)
            .map((item: any) => item.product)
            .slice(0, limit);
          setProducts(recentlyViewedProducts);
          setIsRecentlyViewed(true);
        } else if (showFallback) {
          // Fallback to latest products if no recently viewed items
          const fallbackRes = await fetch(`/api/v1/products?limit=${limit}&sortBy=createdAt&sortOrder=desc`);
          const fallbackData = await fallbackRes.json();
          if (fallbackData.success && fallbackData.data) {
            const items = Array.isArray(fallbackData.data) ? fallbackData.data : [];
            setProducts(items);
            setIsRecentlyViewed(false);
          }
        }
      } catch (err) {
        console.error("Failed to fetch recently viewed products:", err);
        if (showFallback) {
          // Fallback to latest products on error
          try {
            const fallbackRes = await fetch(`/api/v1/products?limit=${limit}&sortBy=createdAt&sortOrder=desc`);
            const fallbackData = await fallbackRes.json();
            if (fallbackData.success && fallbackData.data) {
              const items = Array.isArray(fallbackData.data) ? fallbackData.data : [];
              setProducts(items);
              setIsRecentlyViewed(false);
            }
          } catch (fallbackErr) {
            console.error("Failed to fetch fallback products:", fallbackErr);
          }
        }
      } finally {
        setLoading(false);
      }
    };
    fetchRecentlyViewed();
  }, [limit, showFallback]);

  const handlePrev = useCallback(() => {
    if (!sliderRef.current) return;
    sliderRef.current.swiper.slidePrev();
  }, []);

  const handleNext = useCallback(() => {
    if (!sliderRef.current) return;
    sliderRef.current.swiper.slideNext();
  }, []);

  if (loading) {
    return (
      <section className={`overflow-hidden py-10 ${className}`}>
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="mb-10">
            <div className="h-6 bg-gray-200 rounded w-48 mb-2 animate-pulse" />
            <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: Math.min(limit, 4) }, (_, i) => (
              <div key={i} className="h-[320px] bg-gray-200 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (products.length === 0) return null;

  const displayTitle = isRecentlyViewed ? title : "Latest Products";
  const displaySubtitle = isRecentlyViewed ? subtitle : "Discover Our Newest Arrivals";

  return (
    <section className={`overflow-hidden py-10 ${className}`}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="swiper recently-viewed-carousel common-carousel">
          <div className="mb-10 flex items-center justify-between">
            <div>
              <span className="flex items-center gap-2.5 font-medium text-dark mb-1.5">
                <Image
                  src="/images/icons/icon-05.svg"
                  width={17}
                  height={17}
                  alt="icon"
                />
                {displayTitle}
              </span>
              <h2 className="font-semibold text-xl xl:text-heading-5 text-dark">
                {displaySubtitle}
              </h2>
            </div>

            {products.length > 4 && (
              <div className="flex items-center gap-3">
                <button 
                  onClick={handlePrev} 
                  className="swiper-button-prev w-10 h-10 rounded-full bg-gray-100 hover:bg-blue hover:text-white transition-colors duration-200 flex items-center justify-center"
                  aria-label="Previous"
                >
                  <svg className="fill-current" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M15.4881 4.43057C15.8026 4.70014 15.839 5.17361 15.5694 5.48811L9.98781 12L15.5694 18.5119C15.839 18.8264 15.8026 19.2999 15.4881 19.5695C15.1736 19.839 14.7001 19.8026 14.4306 19.4881L8.43056 12.4881C8.18981 12.2072 8.18981 11.7928 8.43056 11.5119L14.4306 4.51192C14.7001 4.19743 15.1736 4.161 15.4881 4.43057Z" fill="" />
                  </svg>
                </button>
                <button 
                  onClick={handleNext} 
                  className="swiper-button-next w-10 h-10 rounded-full bg-gray-100 hover:bg-blue hover:text-white transition-colors duration-200 flex items-center justify-center"
                  aria-label="Next"
                >
                  <svg className="fill-current" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M8.51192 4.43057C8.82641 4.161 9.29989 4.19743 9.56946 4.51192L15.5695 11.5119C15.8102 11.7928 15.8102 12.2072 15.5695 12.4881L9.56946 19.4881C9.29989 19.8026 8.82641 19.839 8.51192 19.5695C8.19743 19.2999 8.161 18.8264 8.43057 18.5119L14.0122 12L8.43057 5.48811C8.161 5.17361 8.19743 4.70014 8.51192 4.43057Z" fill="" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          <Swiper 
            ref={sliderRef} 
            slidesPerView={4} 
            spaceBetween={20} 
            className="recently-viewed-swiper"
            breakpoints={{
              320: {
                slidesPerView: 1,
                spaceBetween: 10,
              },
              640: {
                slidesPerView: 2,
                spaceBetween: 15,
              },
              768: {
                slidesPerView: 3,
                spaceBetween: 20,
              },
              1024: {
                slidesPerView: 4,
                spaceBetween: 20,
              },
            }}
          >
            {products.map((product) => (
              <SwiperSlide key={product.id}>
                <ProductItem item={product} />
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Clear recently viewed button for authenticated users with recently viewed items */}
          {isRecentlyViewed && (
            <div className="text-center mt-6">
              <button 
                onClick={async () => {
                  try {
                    const res = await fetch('/api/v1/user/recently-viewed/clear', {
                      method: 'DELETE'
                    });
                    if (res.ok) {
                      setProducts([]);
                    }
                  } catch (err) {
                    console.error('Failed to clear recently viewed:', err);
                  }
                }}
                className="text-sm text-gray-500 hover:text-blue transition-colors duration-200"
              >
                Clear Recently Viewed
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}