import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site-metadata";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo/site-url";

/**
 * Organization + WebSite with sitelinks search box (Google).
 * Rendered once in the root layout.
 */
export default function DefaultJsonLd() {
  const origin = getSiteOrigin();
  const logo = toAbsoluteUrl("/logo.png")!;

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: origin,
    logo,
    areaServed: { "@type": "Country", name: "Nepal" },
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    inLanguage: "en-NP",
    url: origin,
    description: SITE_DESCRIPTION,
    publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: logo } },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${origin}/shop-with-sidebar?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const payload = [organization, website];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
