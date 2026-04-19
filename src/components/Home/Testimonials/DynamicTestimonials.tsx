"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide, type SwiperRef } from "swiper/react";
import { A11y, Keyboard } from "swiper/modules";

import "swiper/css";

interface Testimonial {
  id: string;
  customerName: string;
  customerRole?: string;
  customerImage?: string;
  review: string;
  rating: number;
  displayOrder: number;
  createdAt: string;
}

interface SingleItemProps {
  testimonial: Testimonial;
}

const SingleItem: React.FC<SingleItemProps> = ({ testimonial }) => {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <svg
        key={index}
        className={`fill-current ${index < rating ? "text-yellow-500" : "text-gray-300"}`}
        width="18"
        height="17"
        viewBox="0 0 18 17"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M9 0L11.0206 6.21885H17.5595L12.2694 10.0623L14.2901 16.2812L9 12.4377L3.70993 16.2812L5.73056 10.0623L0.440492 6.21885H6.97937L9 0Z" />
      </svg>
    ));
  };

  return (
    <div className="text-center">
      <div className="w-22.5 h-22.5 rounded-full border-2 border-gray-3 mx-auto mb-6 overflow-hidden">
        {testimonial.customerImage ? (
          <Image
            src={testimonial.customerImage}
            alt={testimonial.customerName}
            width={90}
            height={90}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-gray-400"
            >
              <path
                d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z"
                fill="currentColor"
              />
              <path
                d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z"
                fill="currentColor"
              />
            </svg>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-1 mb-5">
        {renderStars(testimonial.rating)}
      </div>

      <p className="max-w-[368px] mx-auto mb-7.5">{testimonial.review}</p>

      <h4 className="font-medium text-dark mb-1.5">{testimonial.customerName}</h4>

      {testimonial.customerRole && (
        <span className="text-custom-sm">{testimonial.customerRole}</span>
      )}
    </div>
  );
};

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const sliderRef = useRef<SwiperRef | null>(null);

  const handlePrev = useCallback(() => {
    sliderRef.current?.swiper.slidePrev();
  }, []);

  const handleNext = useCallback(() => {
    sliderRef.current?.swiper.slideNext();
  }, []);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch("/api/v1/testimonials?limit=10");
        const data = await response.json();

        if (data.success) {
          setTestimonials(data.data.testimonials);
        } else {
          setError("Failed to load testimonials");
        }
      } catch (err) {
        console.error("Error fetching testimonials:", err);
        setError("Failed to load testimonials");
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonials();
  }, []);

  if (loading) {
    return (
      <section className="overflow-hidden py-20">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="animate-pulse text-center">
            <div className="h-8 bg-gray-200 rounded mx-auto mb-3 max-w-[200px]"></div>
            <div className="h-12 bg-gray-200 rounded mx-auto mb-10 max-w-[400px]"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="text-center">
                  <div className="w-22.5 h-22.5 rounded-full bg-gray-200 mx-auto mb-6"></div>
                  <div className="flex items-center justify-center gap-1 mb-5">
                    {[1, 2, 3, 4, 5].map((j) => (
                      <div key={j} className="w-4 h-4 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                  <div className="h-20 bg-gray-200 rounded mb-7.5 mx-auto"></div>
                  <div className="h-6 bg-gray-200 rounded mb-1.5 max-w-[150px] mx-auto"></div>
                  <div className="h-4 bg-gray-200 rounded max-w-[100px] mx-auto"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error || testimonials.length === 0) {
    return null;
  }

  const canToggleAll = testimonials.length > 3;

  return (
    <section className="overflow-hidden py-20">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="text-center mb-12.5">
          <span className="block font-medium text-blue text-custom-sm mb-3.5">Testimonials</span>

          <h2 className="max-w-[571px] mx-auto font-bold text-dark text-xl lg:text-heading-4 xl:text-heading-3 !leading-[1.219]">
            What Customers Say About Our Products
          </h2>
        </div>

        {showAll ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {testimonials.map((testimonial) => (
              <SingleItem key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
        ) : (
          <>
            <div className="hidden lg:grid grid-cols-3 gap-10">
              {testimonials.slice(0, 3).map((testimonial) => (
                <SingleItem key={testimonial.id} testimonial={testimonial} />
              ))}
            </div>

            <div className="lg:hidden testimonial-carousel common-carousel p-5">
              <Swiper
                ref={sliderRef}
                modules={[Keyboard, A11y]}
                slidesPerView={1}
                spaceBetween={24}
                keyboard={{ enabled: true }}
                a11y={{ enabled: true }}
                className="!overflow-visible"
              >
                {testimonials.map((testimonial) => (
                  <SwiperSlide key={testimonial.id}>
                    <SingleItem testimonial={testimonial} />
                  </SwiperSlide>
                ))}
              </Swiper>

              <div className="flex items-center justify-center gap-4 mt-10">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="flex items-center justify-center w-11 h-11 rounded-full border border-gray-3 text-dark ease-out duration-200 hover:text-white hover:bg-blue hover:border-blue"
                  aria-label="Previous testimonial"
                >
                  <svg
                    className="fill-current"
                    width="8"
                    height="14"
                    viewBox="0 0 8 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7 1L1 7L7 13"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="flex items-center justify-center w-11 h-11 rounded-full border border-gray-3 text-dark ease-out duration-200 hover:text-white hover:bg-blue hover:border-blue"
                  aria-label="Next testimonial"
                >
                  <svg
                    className="fill-current"
                    width="8"
                    height="14"
                    viewBox="0 0 8 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M1 13L7 7L1 1"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </>
        )}

        {canToggleAll ? (
          <div className="text-center mt-10">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="inline-flex font-medium text-blue border border-blue py-3 px-7.5 rounded-md ease-out duration-200 hover:bg-blue hover:text-white"
            >
              {showAll
                ? "Show fewer testimonials"
                : `View all testimonials (${testimonials.length})`}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default Testimonials;
