import type { Product, Category } from "@prisma/client";

export type PdpFaqItem = { question: string; answer: string };

type ProductForFaq = Pick<Product, "title" | "sku" | "brand"> & {
  category: Pick<Category, "name"> | null;
};

function formatNpr(amount: number): string {
  if (!Number.isFinite(amount)) return "";
  return amount.toLocaleString("en-NP", { maximumFractionDigits: 0 });
}

export function buildPdpFaqs(
  product: ProductForFaq & { price: unknown; discountedPrice: unknown | null },
): PdpFaqItem[] {
  const brand = product.brand?.trim() || "this product";
  const category = product.category?.name?.trim() || "our catalog";
  const list = Number(product.price);
  const disc = product.discountedPrice != null ? Number(product.discountedPrice) : NaN;
  const display =
    !Number.isNaN(disc) && disc < list && disc >= 0 ? disc : list;
  const priceText = formatNpr(display) ? `NPR ${formatNpr(display)}` : "the listed NPR price";

  return [
    {
      question: `Is ${product.title} genuine and new?`,
      answer:
        "SB Vision sells genuine products sourced for the Nepal market. Items are new unless clearly marked otherwise. You can verify packaging, IMEI (where applicable), and warranty terms on delivery.",
    },
    {
      question: `What is the price of ${product.title} in Nepal?`,
      answer: `The current price on this page is ${priceText}, including applicable store pricing. Prices may change during promotions; the PDP always shows the latest amount before checkout.`,
    },
    {
      question: "Do you deliver in Kathmandu and outside the Valley?",
      answer:
        "We ship across Nepal where our courier partners service. Delivery time and fees depend on your address—you will see shipping options at checkout. Kathmandu Valley orders are typically faster.",
    },
    {
      question: "What payment methods do you accept?",
      answer:
        "You can pay using supported online methods (including eSewa where enabled) and cash on delivery when available for your order. Available methods are shown at checkout.",
    },
    {
      question: "What is your return or warranty policy?",
      answer:
        "Returns and warranties depend on product category and supplier terms. Please read our Refund Policy and Terms of Use, or contact support with your order number for help with a defective or incorrect item.",
    },
    {
      question: `How do I choose the right ${category} (${brand})?`,
      answer: `Compare specifications in the description tab, check in-box contents, and read approved buyer reviews on this page. If you are unsure, use Q&A or contact us before you order ${product.title}.`,
    },
    {
      question: "How can I track my order?",
      answer:
        "After purchase, sign in to your account to view order status and tracking when a tracking ID is assigned. You will also receive updates by email or SMS if configured on your account.",
    },
  ];
}
