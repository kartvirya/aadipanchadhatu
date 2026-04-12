"use client";

import { useState, useEffect } from "react";
import HeroCarousel, { HeroBanner } from "./HeroCarousel";
import HeroFeature from "./HeroFeature";
import Image from "next/image";
import Link from "next/link";

const Hero = () => {
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch("/api/v1/cms/banners?type=hero&limit=3");
        const data = await response.json();

        if (data.success && data.data.banners) {
          setBanners(data.data.banners);
        } else {
          setError("Failed to load banners");
        }
      } catch (err) {
        console.error("Error fetching hero banners:", err);
        setError("Failed to load banners");
      } finally {
        setLoading(false);
      }
    };
    fetchBanners();
  }, []);

  const mainBanners =
    banners.filter((b) => b.position === "main").length > 0
      ? banners.filter((b) => b.position === "main")
      : banners.slice(0, 1);
  const sideBanners = banners.filter((b) => b.position === "side");
  const [side1, side2] =
    sideBanners.length >= 2
      ? [sideBanners[0], sideBanners[1]]
      : banners.length >= 3
        ? [banners[1], banners[2]]
        : banners.length >= 2
          ? [banners[1], null]
          : [null, null];

  return (
    <section className="overflow-hidden pb-10 lg:pb-12.5 xl:pb-15 pt-57.5 sm:pt-45 lg:pt-30 xl:pt-51.5 bg-[#E5EAF4]">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-wrap gap-5">
          <div className="xl:max-w-[757px] w-full">
            <div className="relative z-1 rounded-[10px] bg-white overflow-hidden">
              <Image
                src="/images/hero/hero-bg.png"
                alt="hero bg shapes"
                className="absolute right-0 bottom-0 -z-1"
                width={534}
                height={520}
              />
              <HeroCarousel
                banners={mainBanners.length > 0 ? mainBanners : banners}
                loading={loading}
                error={error}
              />
            </div>
          </div>

          <div className="xl:max-w-[393px] w-full">
            <div className="flex flex-col sm:flex-row xl:flex-col gap-5">
              {side1 && (
                <SideBannerCard banner={side1} />
              )}
              {side2 && (
                <SideBannerCard banner={side2} />
              )}
              {!side1 && !side2 && !loading && (
                <>
                  <PlaceholderSideCard
                    title="iPhone 14 Plus & 14 Pro Max"
                    subtitle="limited time offer"
                    salePrice="Rs 699"
                    originalPrice="Rs 999"
                    imageUrl="/images/hero/hero-02.png"
                    linkUrl="/shop-with-sidebar?category=mobile"
                  />
                  <PlaceholderSideCard
                    title="Wireless Headphone"
                    subtitle="limited time offer"
                    salePrice="Rs 699"
                    originalPrice="Rs 999"
                    imageUrl="/images/hero/hero-01.png"
                    linkUrl="/shop-with-sidebar?category=audio"
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <HeroFeature />
    </section>
  );
};

function SideBannerCard({ banner }: { banner: HeroBanner }) {
  const link = banner.linkUrl || "#";
  const salePrice = banner.salePrice ? `Rs ${banner.salePrice}` : null;
  const originalPrice = banner.originalPrice ? `Rs ${banner.originalPrice}` : null;

  return (
    <div className="w-full relative rounded-[10px] bg-white p-4 sm:p-7.5">
      <div className="flex items-center gap-14">
        <div>
          <h2 className="max-w-[153px] font-semibold text-dark text-xl mb-20">
            <Link href={link}>{banner.title}</Link>
          </h2>
          <div>
            {banner.subtitle && (
              <p className="font-medium text-dark-4 text-custom-sm mb-1.5">
                {banner.subtitle}
              </p>
            )}
            {(salePrice || originalPrice) && (
              <span className="flex items-center gap-3">
                {salePrice && (
                  <span className="font-medium text-heading-5 text-red">
                    {salePrice}
                  </span>
                )}
                {originalPrice && (
                  <span className="font-medium text-2xl text-dark-4 line-through">
                    {originalPrice}
                  </span>
                )}
              </span>
            )}
          </div>
        </div>
        <div>
          <Image
            src={banner.imageUrl}
            alt={banner.title}
            width={123}
            height={161}
          />
        </div>
      </div>
    </div>
  );
}

function PlaceholderSideCard({
  title,
  subtitle,
  salePrice,
  originalPrice,
  imageUrl,
  linkUrl,
}: {
  title: string;
  subtitle: string;
  salePrice: string;
  originalPrice: string;
  imageUrl: string;
  linkUrl: string;
}) {
  return (
    <div className="w-full relative rounded-[10px] bg-white p-4 sm:p-7.5">
      <div className="flex items-center gap-14">
        <div>
          <h2 className="max-w-[153px] font-semibold text-dark text-xl mb-20">
            <Link href={linkUrl}>{title}</Link>
          </h2>
          <div>
            <p className="font-medium text-dark-4 text-custom-sm mb-1.5">
              {subtitle}
            </p>
            <span className="flex items-center gap-3">
              <span className="font-medium text-heading-5 text-red">
                {salePrice}
              </span>
              <span className="font-medium text-2xl text-dark-4 line-through">
                {originalPrice}
              </span>
            </span>
          </div>
        </div>
        <div>
          <Image src={imageUrl} alt={title} width={123} height={161} />
        </div>
      </div>
    </div>
  );
}

export default Hero;
