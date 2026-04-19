"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";

interface Promotion {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  linkUrl?: string;
  buttonText?: string;
  backgroundColor?: string;
  textColor?: string;
  endDate?: string;
  isActive: boolean;
}

const CountDown = () => {
  const [days, setDays] = useState(0);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [promotion, setPromotion] = useState<Promotion | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCountdownPromotion = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/v1/cms/promotions?position=countdown&limit=1');
        const data = await response.json();
        
        if (data.success && data.data.promotions.length > 0) {
          setPromotion(data.data.promotions[0]);
        }
      } catch (error) {
        console.error('Error fetching countdown promotion:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCountdownPromotion();
  }, []);

  const getTime = (deadline: string) => {
    const time = Date.parse(deadline) - Date.now();

    if (time < 0) {
      setDays(0);
      setHours(0);
      setMinutes(0);
      setSeconds(0);
      return;
    }

    setDays(Math.floor(time / (1000 * 60 * 60 * 24)));
    setHours(Math.floor((time / (1000 * 60 * 60)) % 24));
    setMinutes(Math.floor((time / 1000 / 60) % 60));
    setSeconds(Math.floor((time / 1000) % 60));
  };

  useEffect(() => {
    if (!promotion?.endDate) return;

    const interval = setInterval(() => getTime(promotion.endDate!), 1000);
    return () => clearInterval(interval);
  }, [promotion?.endDate]);

  if (loading) {
    return (
      <section className="overflow-hidden py-20">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="animate-pulse">
            <div className="relative overflow-hidden z-1 rounded-lg bg-gray-200 h-64"></div>
          </div>
        </div>
      </section>
    );
  }

  if (!promotion || !promotion.isActive) {
    return null;
  }

  // Check if countdown has ended
  const isEnded = promotion.endDate && Date.parse(promotion.endDate) <= Date.now();

  return (
    <section className="overflow-hidden py-20">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div 
          className="relative overflow-hidden z-1 rounded-lg p-4 sm:p-7.5 lg:p-10 xl:p-15"
          style={{ backgroundColor: promotion.backgroundColor || '#D0E9F3' }}
        >
          <div className="max-w-[422px] w-full">
            <span 
              className="block font-medium text-custom-1 mb-2.5"
              style={{ color: promotion.textColor || '#158dcb' }}
            >
              {isEnded ? 'Deal Ended!' : "Don't Miss!!"}
            </span>

            <h2 
              className="font-bold text-xl lg:text-heading-4 xl:text-heading-3 mb-3"
              style={{ color: promotion.textColor || '#1F2937' }}
            >
              {promotion.title}
            </h2>

            {promotion.description && (
              <p style={{ color: promotion.textColor || '#1F2937' }}>
                {promotion.description}
              </p>
            )}

            {!isEnded && promotion.endDate && (
              <div className="flex flex-wrap gap-6 mt-6">
                {/* Days */}
                <div className="flex flex-col items-center justify-center w-16 h-16 bg-white rounded-lg shadow-sm">
                  <span className="text-xl lg:text-heading-5 font-bold text-dark">
                    {days.toString().padStart(2, '0')}
                  </span>
                  <span className="text-custom-xs text-gray-600">Days</span>
                </div>

                {/* Hours */}
                <div className="flex flex-col items-center justify-center w-16 h-16 bg-white rounded-lg shadow-sm">
                  <span className="text-xl lg:text-heading-5 font-bold text-dark">
                    {hours.toString().padStart(2, '0')}
                  </span>
                  <span className="text-custom-xs text-gray-600">Hours</span>
                </div>

                {/* Minutes */}
                <div className="flex flex-col items-center justify-center w-16 h-16 bg-white rounded-lg shadow-sm">
                  <span className="text-xl lg:text-heading-5 font-bold text-dark">
                    {minutes.toString().padStart(2, '0')}
                  </span>
                  <span className="text-custom-xs text-gray-600">Min</span>
                </div>

                {/* Seconds */}
                <div className="flex flex-col items-center justify-center w-16 h-16 bg-white rounded-lg shadow-sm">
                  <span className="text-xl lg:text-heading-5 font-bold text-dark">
                    {seconds.toString().padStart(2, '0')}
                  </span>
                  <span className="text-custom-xs text-gray-600">Sec</span>
                </div>
              </div>
            )}

            {promotion.linkUrl && promotion.buttonText && !isEnded && (
              <a
                href={promotion.linkUrl}
                className="inline-flex font-medium bg-blue text-white py-3 px-7.5 rounded-md ease-out duration-200 hover:bg-blue-dark mt-7.5"
              >
                {promotion.buttonText}
              </a>
            )}
          </div>

          {/* Background Images */}
          <Image
            src={promotion.imageUrl || "/images/countdown/countdown-bg.png"}
            alt="countdown background"
            className="absolute bottom-0 right-0 -z-1"
            width={400}
            height={300}
          />

          {/* Additional product image */}
          {promotion.imageUrl && (
            <Image
              src={promotion.imageUrl}
              alt={promotion.title}
              className="absolute bottom-5 right-5 lg:right-10"
              width={200}
              height={200}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default CountDown;