/** Short, unique HTML-safe intros for the shop listing (SEO + UX). Extend slug keys as you add categories. */

const SLUG_INTROS: Record<string, string> = {
  smartphones:
    "Browse smartphones in Nepal with clear NPR pricing, genuine stock, and delivery options. Filter by price and sort by newest or best sellers to match your budget.",
  mobile:
    "Shop mobile phones and related devices for Nepal—compare prices, check availability, and order online with SB Vision.",
  accessories:
    "Find cases, chargers, audio, and everyday accessories that pair with your phone or laptop. Ideal add-ons before checkout.",
  audio:
    "Explore earbuds, headphones, and speakers suited for commute, work, and workouts—priced in NPR with local support.",
  laptops:
    "Compare laptops for study, office, and creative work. Check specs, warranty notes, and stock before you buy.",
  tablets:
    "Tablet listings for entertainment, reading, and light productivity—filter by price and sort to narrow your choice.",
};

export function getShopListingIntro(params: {
  categorySlug: string | null;
  categoryName: string | null;
  searchTerm: string | null;
}): { heading: string; body: string } {
  const q = params.searchTerm?.trim();
  if (q) {
    return {
      heading: `Search results for “${q}”`,
      body: `Showing products that match your search. Refine with category filters or sort by price and popularity. All prices are in NPR unless stated otherwise.`,
    };
  }

  const slug = params.categorySlug?.toLowerCase().trim() || "";
  const name = params.categoryName?.trim() || "this category";

  if (slug && SLUG_INTROS[slug]) {
    return { heading: `${name} in Nepal`, body: SLUG_INTROS[slug] };
  }

  if (params.categoryName) {
    return {
      heading: `${name} at SB Vision`,
      body: `Shop ${name} online in Nepal with SB Vision—genuine products, NPR pricing, and support for delivery in Kathmandu and nationwide where couriers reach. Use filters to narrow by price and availability.`,
    };
  }

  return {
    heading: "Shop gadgets and phones online in Nepal",
    body: "SB Vision is your online store for smartphones, accessories, and electronics in Nepal. Browse the full catalog, compare NPR prices, and order with secure checkout and clear delivery expectations.",
  };
}
