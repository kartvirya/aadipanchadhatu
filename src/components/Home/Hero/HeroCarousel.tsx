"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { useState, useEffect } from "react";

// Import Swiper styles
import "swiper/css/pagination";
import "swiper/css";

import Image from "next/image";
import Link from "next/link";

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
  salePrice?: string | null;
  originalPrice?: string | null;
  discountPrimary?: string | null;
  discountLine1?: string | null;
  discountLine2?: string | null;
}

/** Prefer explicit CMS fields; fall back to legacy subtitle heuristics for old rows. */
function discountFromBanner(banner: HeroBanner): {
  primary: string;
  line1: string;
  line2: string;
} | null {
  const primary = (banner.discountPrimary ?? "").trim();
  const line1 = (banner.discountLine1 ?? "").trim();
  const line2 = (banner.discountLine2 ?? "").trim();
  if (primary || line1 || line2) {
    return { primary, line1, line2 };
  }
  const sub = banner.subtitle?.trim();
  if (!sub) return null;
  return {
    primary: sub.includes("%") ? (sub.split(/\s+/)[0] || "30%") : "30%",
    line1: sub.includes("Sale") ? "Sale" : "Off",
    line2: sub.includes("Sale") ? "Off" : "Now",
  };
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
      <div className="grid min-h-[400px] items-center gap-8 px-6 py-10 sm:grid-cols-2 sm:px-10">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue">Latest smartphones & accessories</p>
          <h2 className="mb-2 text-2xl font-semibold text-dark sm:text-3xl">
            Top brands. Best prices in Nepal.
          </h2>
          <p className="mb-5 text-dark-4">Starting from Rs 4,999 with fast delivery and trusted support.</p>
          <Link
            href="/shop-with-sidebar"
            className="inline-flex rounded-md bg-dark px-6 py-3 text-sm font-medium text-white transition hover:bg-blue"
          >
            Shop now
          </Link>
          {error ? <p className="mt-3 text-xs text-red">{error}</p> : null}
        </div>
        <div className="mx-auto flex h-[220px] w-[220px] items-center justify-center rounded-2xl bg-gray-1">
          <Image src="/images/hero/hero-bg.png" alt="Shopping hero visual" width={180} height={180} />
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
      {banners.map((banner) => {
        const disc = discountFromBanner(banner);
        const showDisc = disc && (disc.primary || disc.line1 || disc.line2);
        const sale = (banner.salePrice ?? "").trim();
        const orig = (banner.originalPrice ?? "").trim();

        return (
        <SwiperSlide key={banner.id}>
          <div className="flex items-center pt-6 sm:pt-0 flex-col-reverse sm:flex-row">
            <div className="max-w-[394px] py-10 sm:py-15 lg:py-24.5 pl-4 sm:pl-7.5 lg:pl-12.5">
              {showDisc && (
                <div className="flex items-center gap-4 mb-7.5 sm:mb-10">
                  {disc!.primary ? (
                    <span className="block font-semibold text-heading-3 sm:text-heading-1 text-blue">
                      {disc!.primary}
                    </span>
                  ) : null}
                  {(disc!.line1 || disc!.line2) ? (
                    <span className="block text-dark text-sm sm:text-custom-1 sm:leading-[24px]">
                      {disc!.line1 ? (
                        <>
                          {disc!.line1}
                          {disc!.line2 ? (
                            <>
                              <br />
                              {disc!.line2}
                            </>
                          ) : null}
                        </>
                      ) : (
                        disc!.line2
                      )}
                    </span>
                  ) : null}
                </div>
              )}

              <h1 className="font-semibold text-dark text-xl sm:text-3xl mb-3">
                {banner.linkUrl ? (
                  <a href={banner.linkUrl}>{banner.title}</a>
                ) : (
                  banner.title
                )}
              </h1>

              {(sale || orig) ? (
                <p className="mb-3 flex flex-wrap items-center gap-3">
                  {sale ? (
                    <span className="font-medium text-heading-5 text-red">Rs {sale}</span>
                  ) : null}
                  {orig ? (
                    <span className="font-medium text-xl text-dark-4 line-through">Rs {orig}</span>
                  ) : null}
                </p>
              ) : null}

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

            <div className="pr-3">
              <Image
                src={banner.imageUrl}
                alt={banner.title}
                width={351}
                height={358}
                className="h-auto w-auto max-h-[340px] object-contain"
              />
            </div>
          </div>
        </SwiperSlide>
        );
      })}
    </Swiper>
  );
};

export default HeroCarousel;
