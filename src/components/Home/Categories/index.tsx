"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { useCallback, useRef, useEffect, useState } from "react";
import { Mousewheel, Keyboard, A11y } from "swiper/modules";
import { fetchCategories } from "@/lib/api/client";
import { normalizeStoreAssetUrl } from "@/lib/utils/public-asset-url";

import "swiper/css/navigation";
import "swiper/css";
import SingleItem from "./SingleItem";

type ApiCategory = {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  isPopular?: boolean;
};

const Categories = () => {
  const sliderRef = useRef(null);
  const [rootCategories, setRootCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const handlePrev = useCallback(() => {
    if (!sliderRef.current) return;
    (sliderRef.current as { swiper: { slidePrev: () => void } }).swiper.slidePrev();
  }, []);

  const handleNext = useCallback(() => {
    if (!sliderRef.current) return;
    (sliderRef.current as { swiper: { slideNext: () => void } }).swiper.slideNext();
  }, []);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        const response = await fetchCategories({
          limit: 200,
          parentId: null,
        });

        if (response.success && response.data && Array.isArray(response.data)) {
          setRootCategories(response.data as ApiCategory[]);
        } else {
          setRootCategories([]);
        }
      } catch (error) {
        console.error("Failed to load categories:", error);
        setRootCategories([]);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const popular = rootCategories.filter((c) => c.isPopular);
  const displayed =
    !showAll && popular.length > 0 ? popular : rootCategories;
  const canExpand =
    popular.length > 0 && popular.length < rootCategories.length;

  const categories = displayed.map((cat) => ({
    id: cat.id,
    title: cat.name,
    img:
      normalizeStoreAssetUrl(cat.imageUrl) ||
      "/images/categories/default.png",
    slug: cat.slug,
  }));

  const heading = showAll || popular.length === 0 ? "Browse by Category" : "Popular categories";

  return (
    <section className="overflow-hidden pt-17.5">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 pb-15 border-b border-surface-border">
        <div className="swiper categories-carousel common-carousel">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="aadi-section-eyebrow mb-2">Browse</p>
              <h2 className="aadi-section-title">{heading}</h2>
              {!showAll && popular.length > 0 ? (
                <p className="text-custom-sm text-cream-muted mt-1 max-w-xl">
                  Showing popular categories. Use &quot;See all&quot; to browse every top-level category.
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
              {canExpand ? (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="text-sm font-medium text-gold hover:text-gold-light underline-offset-2 hover:underline order-first sm:order-none"
                >
                  {showAll ? "Show popular only" : "See all categories"}
                </button>
              ) : null}
              <button type="button" onClick={handlePrev} className="swiper-button-prev" aria-label="Previous slide">
                <svg
                  className="fill-current"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M15.4881 4.43057C15.8026 4.70014 15.839 5.17361 15.5694 5.48811L9.98781 12L15.5694 18.5119C15.839 18.8264 15.8026 19.2999 15.4881 19.5695C15.1736 19.839 14.7001 19.8026 14.4306 19.4881L8.43056 12.4881C8.18981 12.2072 8.18981 11.7928 8.43056 11.5119L14.4306 4.51192C14.7001 4.19743 15.1736 4.161 15.4881 4.43057Z"
                    fill=""
                  />
                </svg>
              </button>

              <button type="button" onClick={handleNext} className="swiper-button-next" aria-label="Next slide">
                <svg
                  className="fill-current"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M8.51192 4.43057C8.82641 4.161 9.29989 4.19743 9.56946 4.51192L15.5695 11.5119C15.8102 11.7928 15.8102 12.2072 15.5695 12.4881L9.56946 19.4881C9.29989 19.8026 8.82641 19.839 8.51192 19.5695C8.19743 19.2999 8.161 18.8264 8.43057 18.5119L14.0122 12L8.43057 5.48811C8.161 5.17361 8.19743 4.70014 8.51192 4.43057Z"
                    fill=""
                  />
                </svg>
              </button>
            </div>
          </div>

          <Swiper
            ref={sliderRef}
            modules={[Mousewheel, Keyboard, A11y]}
            slidesPerView={6}
            spaceBetween={16}
            mousewheel={{ forceToAxis: true }}
            keyboard={{ enabled: true }}
            breakpoints={{
              0: {
                slidesPerView: 2,
              },
              1000: {
                slidesPerView: 4,
              },
              1200: {
                slidesPerView: 6,
              },
            }}
          >
            {loading ? (
              [...Array(6)].map((_, i) => (
                <SwiperSlide key={i}>
                  <div className="animate-pulse">
                    <div className="bg-gray-200 h-32 rounded-lg mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
                  </div>
                </SwiperSlide>
              ))
            ) : (
              categories.map((item) => (
                <SwiperSlide key={item.id}>
                  <SingleItem item={item} />
                </SwiperSlide>
              ))
            )}
          </Swiper>
        </div>
      </div>
    </section>
  );
};

export default Categories;
