"use client";

import { Star } from "lucide-react";
import type { Product } from "@/types/product";

export function getProductReviewCount(item: Pick<Product, "reviewCount" | "reviews">): number {
  const raw = item.reviewCount ?? item.reviews;
  if (raw == null || Number.isNaN(Number(raw))) return 0;
  return Math.max(0, Math.floor(Number(raw)));
}

type Props = {
  reviewCount: number;
  averageRating?: number | null;
  starSize?: number;
  className?: string;
};

export function ProductCardRating({
  reviewCount,
  averageRating,
  starSize = 15,
  className = "",
}: Props) {
  if (reviewCount <= 0) {
    return (
      <div className={`mb-2 ${className}`.trim()}>
        <p className="text-custom-sm text-dark-4">No reviews yet</p>
      </div>
    );
  }

  const avg = Number(averageRating);
  const rounded = Math.min(5, Math.max(0, Math.round(Number.isFinite(avg) ? avg : 0)));

  return (
    <div className={`flex items-center gap-2.5 mb-2 ${className}`.trim()}>
      <div
        className="flex items-center gap-1"
        aria-label={`Average rating ${Number.isFinite(avg) ? avg.toFixed(1) : "0"} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={starSize}
            className={
              i <= rounded
                ? "fill-amber-400 text-amber-400"
                : "fill-gray-200 text-gray-200"
            }
            aria-hidden
          />
        ))}
      </div>
      <p className="text-custom-sm">({reviewCount})</p>
    </div>
  );
}
