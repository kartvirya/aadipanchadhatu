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
        const response = await fetch("/api/v1/cms/banners?type=hero&limit=20");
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

  // Carousel: main slot + legacy positions (admin/API default is often "center", not "main")
  const mainBanners = banners.filter((b) => b.position !== "side");
  const sideOrdered = banners.filter((b) => b.position === "side");
  const side1 = sideOrdered[0] ?? null;
  const side2 = sideOrdered[1] ?? null;
  const hasSideColumn = Boolean(side1 || side2);

  return (
    <section className="overflow-hidden pb-10 lg:pb-12.5 xl:pb-15 pt-57.5 sm:pt-45 lg:pt-30 xl:pt-51.5 bg-ink">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-wrap gap-5">
          <div className={hasSideColumn ? "xl:max-w-[757px] w-full" : "w-full"}>
            <div className="relative z-1 overflow-hidden rounded-2xl border border-surface-border bg-surface-elevated shadow-gold">
              <Image
                src="/images/hero/hero-bg.png"
                alt="hero bg shapes"
                className="absolute right-0 bottom-0 -z-1"
                width={534}
                height={520}
              />
              <HeroCarousel
                banners={mainBanners}
                loading={loading}
                error={error}
              />
            </div>
          </div>

          {hasSideColumn ? (
            <div className="xl:max-w-[393px] w-full">
              <div className="flex flex-col sm:flex-row xl:flex-col gap-5">
                {side1 ? <SideBannerCard banner={side1} /> : null}
                {side2 ? <SideBannerCard banner={side2} /> : null}
              </div>
            </div>
          ) : null}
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
    <div className="relative w-full rounded-2xl border border-surface-border bg-surface-elevated p-4 shadow-ornament sm:p-7.5 aadi-ornament-border">
      <div className="flex items-center gap-14">
        <div>
          <h2 className="mb-8 max-w-[190px] font-display text-lg font-semibold text-cream sm:text-xl tracking-wide">
            <Link href={link} className="hover:text-gold transition-colors">{banner.title}</Link>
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

export default Hero;
