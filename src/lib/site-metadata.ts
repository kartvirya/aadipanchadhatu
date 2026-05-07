/** Shared branding and SEO helpers for SB Vision storefront pages. */

import { NP_SEO_KEYWORDS_FOR_METADATA } from "@/lib/seo/np-market-keywords";

export const SITE_NAME = "SB Vision";

/** Root `<title>` default (home uses a dedicated line via `page.tsx`). */
export const SITE_SEO_TITLE_DEFAULT = "SB Vision | Mobile Phones & Accessories Nepal";

/** Subpages: `title: "Cart"` → `Cart | SB Vision Nepal`. */
export const SITE_SEO_TITLE_TEMPLATE = "%s | SB Vision Nepal";

export const SITE_DESCRIPTION =
  "Buy latest smartphones and accessories in Nepal at best prices. iPhones, Samsung, Vivo, earbuds, cases and more — fast delivery in Kathmandu.";

/** Curated Nepal + shopping intent; see `np-market-keywords.ts` for full research clusters. */
export const SITE_KEYWORDS = NP_SEO_KEYWORDS_FOR_METADATA;

/** Use with root layout `title.template` so each page sets `title: "Cart"` → "Cart | SB Vision Nepal". */
export const pageDescriptions = {
  home: SITE_DESCRIPTION,
  shop: "Browse our catalog—filter by category, price, and more. Find what you need at SB Vision.",
  cart: "Review items in your cart, update quantities, and proceed to checkout.",
  checkout: "Complete your purchase securely. Enter shipping and payment details to place your order.",
  wishlist: "Your saved items—move them to the cart or remove when you are done browsing.",
  signin: "Sign in to your SB Vision account to track orders and manage your profile.",
  signup:
    "Create your SB Vision account to shop faster and keep your order history in one place.",
  contact: "Get in touch with SB Vision—questions, support, or feedback—we are here to help.",
  myAccount: "Manage your profile, addresses, and orders from your SB Vision account.",
  blogGrid: "Read tips, updates, and stories from SB Vision.",
  blogGridSidebar: "Browse articles and updates from SB Vision with sidebar navigation.",
  blogDetails: "Read the full article on SB Vision.",
  blogDetailsSidebar: "Read the full article with related content on SB Vision.",
  mailSuccess: "Your message was sent successfully. We will get back to you soon.",
  error: "Something went wrong. Return to the shop or try again.",
  orderSuccess: "Your order was placed successfully. Thank you for shopping with SB Vision.",
  faq: "Answers to common questions about ordering, shipping, payments, and more at SB Vision.",
  refundPolicy: "How refunds and returns work when you shop with SB Vision.",
  termsOfUse: "Terms and conditions for using the SB Vision website and services.",
  privacyPolicy: "How SB Vision collects, uses, and protects your personal information.",
  about:
    "SB Vision is a family-owned mobile accessories store in Kathmandu, Nepal, founded in 1991 by Mr. Suraj Basnet. Discover our 35+ year journey of trust, resilience, and genuine products.",
  certificationsAchievements:
    "Explore SB Vision certifications, awards, and business achievements with supporting photos and details.",
} as const;
