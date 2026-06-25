/** Shared branding and SEO helpers for Aadi Panchadhatu Collection storefront. */

import { NP_SEO_KEYWORDS_FOR_METADATA } from "@/lib/seo/np-market-keywords";

export const SITE_NAME = "Aadi Panchadhatu Collection";

export const SITE_TAGLINE = "Traditional Panchadhatu Jewelry & Spiritual Ornaments";

export const SITE_TIKTOK = "@aadipanchadhatu";

export const SITE_TIKTOK_URL = "https://www.tiktok.com/@aadipanchadhatu";

/** Root `<title>` default (home uses a dedicated line via `page.tsx`). */
export const SITE_SEO_TITLE_DEFAULT =
  "Aadi Panchadhatu Collection | Traditional Jewelry Nepal";

/** Subpages: `title: "Cart"` → `Cart | Aadi Panchadhatu`. */
export const SITE_SEO_TITLE_TEMPLATE = "%s | Aadi Panchadhatu";

export const SITE_DESCRIPTION =
  "Shop authentic Panchadhatu jewelry, traditional Nepali ornaments, and spiritual accessories. Handcrafted gold, silver, copper, brass & iron pieces — delivered across Nepal.";

/** Curated Nepal + shopping intent; see `np-market-keywords.ts` for full research clusters. */
export const SITE_KEYWORDS = [
  ...NP_SEO_KEYWORDS_FOR_METADATA,
  "panchadhatu jewelry",
  "panchadhatu ring Nepal",
  "traditional Nepali jewelry",
  "spiritual ornaments Nepal",
  "handcrafted jewelry Kathmandu",
  "gold jewelry Nepal",
  "cultural accessories Nepal",
  "aadipanchadhatu",
];

/** Use with root layout `title.template` so each page sets `title: "Cart"` → "Cart | Aadi Panchadhatu". */
export const pageDescriptions = {
  home: SITE_DESCRIPTION,
  shop: "Browse our Panchadhatu jewelry collection — rings, bangles, pendants, and traditional ornaments crafted with five sacred metals.",
  discover:
    "Swipe through our jewelry collection TikTok-style. Watch, shop, and discover Panchadhatu pieces made for tradition and modern style.",
  cart: "Review items in your cart, update quantities, and proceed to checkout.",
  checkout: "Complete your purchase securely. Enter shipping and payment details to place your order.",
  wishlist: "Your saved Panchadhatu pieces — move them to the cart or remove when you are done browsing.",
  signin: "Sign in to your Aadi Panchadhatu account to track orders and manage your profile.",
  signup:
    "Create your Aadi Panchadhatu account to shop faster and keep your order history in one place.",
  contact: "Get in touch with Aadi Panchadhatu — questions about jewelry, orders, or custom pieces.",
  myAccount: "Manage your profile, addresses, and orders from your Aadi Panchadhatu account.",
  blogGrid: "Read about Panchadhatu craftsmanship, Nepali traditions, and jewelry care from Aadi Panchadhatu.",
  blogGridSidebar: "Browse articles about traditional jewelry and Nepali culture from Aadi Panchadhatu.",
  blogDetails: "Read the full article on Aadi Panchadhatu Collection.",
  blogDetailsSidebar: "Read the full article with related content on Aadi Panchadhatu.",
  mailSuccess: "Your message was sent successfully. We will get back to you soon.",
  error: "Something went wrong. Return to the shop or try again.",
  orderSuccess: "Your order was placed successfully. Thank you for shopping with Aadi Panchadhatu.",
  faq: "Answers to common questions about Panchadhatu jewelry, ordering, shipping, and payments.",
  refundPolicy: "How refunds and returns work when you shop with Aadi Panchadhatu Collection.",
  termsOfUse: "Terms and conditions for using the Aadi Panchadhatu website and services.",
  privacyPolicy: "How Aadi Panchadhatu collects, uses, and protects your personal information.",
  about:
    "Aadi Panchadhatu Collection celebrates Nepal's sacred five-metal tradition — handcrafted Panchadhatu jewelry for spiritual wellness, cultural pride, and timeless elegance.",
  certificationsAchievements:
    "Explore Aadi Panchadhatu certifications, craftsmanship standards, and business achievements.",
} as const;
