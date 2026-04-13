"use client";

import { getShopListingIntro } from "@/lib/seo/category-intros";

type Cat = { id: string; name: string; slug?: string };

type Props = {
  categories: Cat[];
  selectedCategory: string | null;
  searchTerm: string;
};

export default function ShopCategoryIntro({ categories, selectedCategory, searchTerm }: Props) {
  const selected = selectedCategory
    ? categories.find((c) => c.id === selectedCategory)
    : null;

  const { heading, body } = getShopListingIntro({
    categorySlug: selected?.slug?.trim() || null,
    categoryName: selected?.name?.trim() || null,
    searchTerm: searchTerm.trim() || null,
  });

  return (
    <div className="mb-8 rounded-lg bg-white shadow-1 px-5 py-5 sm:px-7.5 sm:py-6">
      <h1 className="text-xl sm:text-2xl font-semibold text-dark mb-3">{heading}</h1>
      <p className="text-dark-4 text-sm sm:text-base leading-relaxed max-w-[820px]">{body}</p>
    </div>
  );
}
