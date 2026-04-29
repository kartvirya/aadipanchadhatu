const ld = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "SB Vision",
  description:
    "Family-owned mobile accessories and electronics store in Kathmandu, Nepal. Founded in 1991 by Mr. Suraj Basnet. Offers genuine mobile accessories, phone covers, chargers, earphones, and more with nationwide delivery.",
  url: "https://sbvision.com.np",
  logo: "https://sbvision.com.np/logo.png",
  foundingDate: "1991",
  founder: [
    { "@type": "Person", name: "Suraj Basnet" },
    { "@type": "Person", name: "Sujan Basnet" },
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Bishalnagar",
    addressLocality: "Kathmandu",
    addressRegion: "Bagmati Province",
    addressCountry: "NP",
  },
  areaServed: "Nepal",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Mobile Accessories",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "Phone Covers" } },
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "Tempered Glass" } },
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "Chargers" } },
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "Power Banks" } },
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "Earphones & Earbuds" } },
      { "@type": "Offer", itemOffered: { "@type": "Product", name: "Data Cables" } },
    ],
  },
};

export default function AboutLocalBusinessJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
    />
  );
}
