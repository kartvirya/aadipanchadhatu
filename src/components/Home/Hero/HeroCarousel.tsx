"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { useState, useEffect } from "react";

// Import Swiper styles
import "swiper/css/pagination";
import "swiper/css";

import Image from "next/image";

export interface HeroBanner {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  linkUrl?: string;
  buttonText?: string;
  position?: string;
  displayOrder: number;
  salePrice?: string;
  originalPrice?: string;
}

interface HeroCarouselProps {
  banners?: HeroBanner[];
  loading?: boolean;
  error?: string | null;
}

const HeroCarousel = ({ banners: propBanners, loading: propLoading, error: propError }: HeroCarouselProps) => {
  const [banners, setBanners] = useState<HeroBanner[]>(propBanners || []);
  const [loading, setLoading] = useState(propLoading ?? true);
  const [error, setError] = useState<string | null>(propError ?? null);

  const fetchBanners = async () => {
    if (propBanners !== undefined) return;
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/v1/cms/banners?type=hero&limit=10');
      const data = await response.json();

      if (data.success && data.data.banners) {
        setBanners(data.data.banners);
      } else {
        setError('Failed to load banners');
      }
    } catch (err) {
      console.error('Error fetching banners:', err);
      setError('Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (propBanners !== undefined) {
      setBanners(propBanners);
      setLoading(false);
      setError(null);
      return;
    }
    fetchBanners();
  }, [propBanners]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] bg-gray-100 animate-pulse">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading banners...</p>
        </div>
      </div>
    );
  }

  if (error || banners.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px] bg-gray-100">
        <div className="text-center">
          <p className="text-gray-600">{error || 'No banners available'}</p>
        </div>
      </div>
    );
  }

  return (
    <Swiper
      spaceBetween={30}
      centeredSlides={true}
      autoplay={{
        delay: 4000,
        disableOnInteraction: false,
      }}
      pagination={{
        clickable: true,
      }}
      modules={[Autoplay, Pagination]}
      className="hero-carousel"
    >
      {banners.map((banner) => (
        <SwiperSlide key={banner.id}>
          <div className="flex items-center pt-6 sm:pt-0 flex-col-reverse sm:flex-row">
            <div className="max-w-[394px] py-10 sm:py-15 lg:py-24.5 pl-4 sm:pl-7.5 lg:pl-12.5">
              {banner.subtitle && (
                <div className="flex items-center gap-4 mb-7.5 sm:mb-10">
                  <span className="block font-semibold text-heading-3 sm:text-heading-1 text-blue">
                    {banner.subtitle.includes('%') ? banner.subtitle.split(' ')[0] : '30%'}
                  </span>
                  <span className="block text-dark text-sm sm:text-custom-1 sm:leading-[24px]">
                    {banner.subtitle.includes('Sale') ? 'Sale' : 'Off'}
                    <br />
                    {banner.subtitle.includes('Sale') ? 'Off' : 'Now'}
                  </span>
                </div>
              )}

              <h1 className="font-semibold text-dark text-xl sm:text-3xl mb-3">
                {banner.linkUrl ? (
                  <a href={banner.linkUrl}>{banner.title}</a>
                ) : (
                  banner.title
                )}
              </h1>

              {banner.description && (
                <p className="mb-6">{banner.description}</p>
              )}

              {banner.linkUrl && banner.buttonText && (
                <a
                  href={banner.linkUrl}
                  className="inline-flex font-medium text-white text-custom-sm rounded-md bg-dark py-3 px-9 ease-out duration-200 hover:bg-blue mt-10"
                >
                  {banner.buttonText}
                </a>
              )}
            </div>

            <div>
              <Image
                src={banner.imageUrl}
                alt={banner.title}
                width={351}
                height={358}
              />
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default HeroCarousel;
