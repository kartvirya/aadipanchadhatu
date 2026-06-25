import React from "react";
import { Gem, ShieldCheck, Truck, HeartHandshake } from "lucide-react";

const featureData = [
  {
    icon: Gem,
    title: "Authentic Panchadhatu",
    description: "Five sacred metals, handcrafted",
  },
  {
    icon: ShieldCheck,
    title: "Certified Quality",
    description: "Genuine materials & craftsmanship",
  },
  {
    icon: Truck,
    title: "Nationwide Delivery",
    description: "Safe shipping across Nepal",
  },
  {
    icon: HeartHandshake,
    title: "Spiritual Heritage",
    description: "Rooted in Nepali tradition",
  },
];

const HeroFeature = () => {
  return (
    <div className="max-w-[1060px] w-full mx-auto px-4 sm:px-8 xl:px-0">
      <div className="mt-7 rounded-xl border border-surface-border bg-surface-elevated/60 backdrop-blur-sm px-4 py-5 sm:px-6 aadi-ornament-border">
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:gap-5">
          {featureData.map((item, key) => (
            <div className="flex min-w-0 items-center gap-3" key={key}>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/5">
                <item.icon className="h-5 w-5 text-gold" strokeWidth={1.75} aria-hidden />
              </div>
              <div>
                <h3 className="font-medium text-sm sm:text-base text-cream leading-tight">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-cream-muted">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroFeature;
