"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";

interface Promotion {
  id: string;
  title: string;
  description?: string;
  discountType: string;
  discountValue?: number;
  imageUrl?: string;
  linkUrl?: string;
  buttonText?: string;
  backgroundColor?: string;
  textColor?: string;
  position: string;
  displayOrder: number;
}

const PromoBanner = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPromotions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/v1/cms/promotions?position=banner&limit=3');
      const data = await response.json();

      if (data.success && data.data.promotions) {
        setPromotions(data.data.promotions);
      } else {
        setError('Failed to load promotions');
      }
    } catch (err) {
      console.error('Error fetching promotions:', err);
      setError('Failed to load promotions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  const formatDiscount = (promotion: Promotion) => {
    if (!promotion.discountValue) return 'Special Offer';
    
    const value = promotion.discountValue;
    if (promotion.discountType === 'percentage') {
      return `UP TO ${value}% OFF`;
    } else if (promotion.discountType === 'fixed') {
      return `Rs. ${value} OFF`;
    }
    return 'Special Offer';
  };

  if (loading) {
    return (
      <section className="overflow-hidden py-20">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="animate-pulse">
            <div className="h-48 bg-gray-200 rounded-lg mb-7.5"></div>
            <div className="grid gap-7.5 grid-cols-1 lg:grid-cols-2">
              <div className="h-32 bg-gray-200 rounded-lg"></div>
              <div className="h-32 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error || promotions.length === 0) {
    return null; // Don't show error section, just hide it gracefully
  }

  // Get the main banner (first promotion)
  const mainPromo = promotions[0];
  const sidePromos = promotions.slice(1);

  return (
    <section className="overflow-hidden py-20">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Main promotional banner */}
        {mainPromo && (
          <div 
            className="relative z-1 overflow-hidden rounded-lg py-12.5 lg:py-17.5 xl:py-22.5 px-4 sm:px-7.5 lg:px-14 xl:px-19 mb-7.5"
            style={{ backgroundColor: mainPromo.backgroundColor || '#F5F5F7' }}
          >
            <div className="max-w-[550px] w-full">
              <span 
                className="block font-medium text-xl mb-3"
                style={{ color: mainPromo.textColor || '#000000' }}
              >
                {mainPromo.title}
              </span>

              <h2 
                className="font-bold text-xl lg:text-heading-4 xl:text-heading-3 mb-5"
                style={{ color: mainPromo.textColor || '#000000' }}
              >
                {formatDiscount(mainPromo)}
              </h2>

              {mainPromo.description && (
                <p style={{ color: mainPromo.textColor || '#000000' }}>
                  {mainPromo.description}
                </p>
              )}

              {mainPromo.linkUrl && mainPromo.buttonText && (
                <a
                  href={mainPromo.linkUrl}
                  className="inline-flex font-medium text-custom-sm text-white bg-blue py-[11px] px-9.5 rounded-md ease-out duration-200 hover:bg-blue-dark mt-7.5"
                >
                  {mainPromo.buttonText}
                </a>
              )}
            </div>

            {mainPromo.imageUrl && (
              <Image
                src={mainPromo.imageUrl}
                alt={mainPromo.title}
                className="absolute bottom-0 right-4 lg:right-26 -z-1"
                width={274}
                height={350}
              />
            )}
          </div>
        )}

        {/* Side promotional banners */}
        <div className="grid gap-7.5 grid-cols-1 lg:grid-cols-2">
          {sidePromos.map((promo, index) => (
            <div
              key={promo.id}
              className="relative z-1 overflow-hidden rounded-lg py-10 xl:py-16 px-4 sm:px-7.5 xl:px-10"
              style={{ backgroundColor: promo.backgroundColor || (index === 0 ? '#DBF4F3' : '#FFECE1') }}
            >
              {promo.imageUrl && (
                <Image
                  src={promo.imageUrl}
                  alt={promo.title}
                  className={`absolute top-1/2 -translate-y-1/2 -z-1 ${
                    index === 0 ? 'left-3 sm:left-10' : 'right-3 sm:right-8.5'
                  }`}
                  width={200}
                  height={200}
                />
              )}

              <div className={index === 0 ? 'text-right' : ''}>
                <span 
                  className="block text-lg mb-1.5"
                  style={{ color: promo.textColor || '#000000' }}
                >
                  {promo.title}
                </span>

                <h2 
                  className="font-bold text-xl lg:text-heading-4 mb-2.5"
                  style={{ color: promo.textColor || '#000000' }}
                >
                  {formatDiscount(promo).includes('UP TO') ? (
                    <>
                      Up to{' '}
                      <span className={index === 0 ? 'text-teal' : 'text-orange'}>
                        {promo.discountValue}%
                      </span>{' '}
                      off
                    </>
                  ) : (
                    formatDiscount(promo)
                  )}
                </h2>

                {promo.description && (
                  <p 
                    className={`text-custom-sm ${index === 0 && 'max-w-[285px]'}`}
                    style={{ color: promo.textColor || '#000000' }}
                  >
                    {promo.description}
                  </p>
                )}

                {promo.linkUrl && promo.buttonText && (
                  <a
                    href={promo.linkUrl}
                    className={`inline-flex font-medium text-custom-sm text-white py-2.5 px-8.5 rounded-md ease-out duration-200 mt-${
                      index === 0 ? '9' : '7.5'
                    } ${
                      index === 0 
                        ? 'bg-teal hover:bg-teal-dark' 
                        : 'bg-orange hover:bg-orange-dark'
                    }`}
                  >
                    {promo.buttonText}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;