/**
 * Nepal market keyword clusters for SB Vision (store / PDP), content planning, and meta.
 *
 * Do not bulk-scrape competitor sites for SEO (ToS, legal risk, duplicate content). Use
 * official tools (Google Search Console, Keyword Planner), Search Console queries, and
 * manual SERP review of peers such as [Gadgetbyte Nepal](http://gadgetbytenepal.com/) and
 * [Hukut](https://hukut.com/) for *ideas*, then write original titles and copy.
 */

/** High-intent shopping — align PDPs, categories, and homepage H1/supporting copy. */
export const transactionalNepal = [
  "buy mobile phone online Nepal",
  "smartphone price Nepal NPR",
  "genuine mobile phone Nepal",
  "mobile shop Kathmandu online",
  "phone accessories Nepal buy online",
  "earbuds Nepal price",
  "mobile cover case Nepal",
  "fast delivery mobile Kathmandu",
  "COD mobile phone Nepal",
  "eSewa payment online shopping Nepal",
] as const;

/** Local + trust signals — use in descriptions, FAQ, footer, policy pages. */
export const localTrustNepal = [
  "authorized dealer Nepal",
  "warranty mobile phone Nepal",
  "original smartphone Nepal",
  "Kathmandu Valley delivery",
  "Nepal online gadget store",
] as const;

/** Category breadth (competitors emphasize gadgets + laptops + audio — mirror what you sell). */
export const categoryNepal = [
  "smartwatch Nepal",
  "Bluetooth speaker Nepal",
  "power bank Nepal",
  "USB cable charger Nepal",
  "tablet Nepal price",
  "laptop accessories Nepal",
  "TWS earbuds Nepal",
  "gaming accessories Nepal",
] as const;

/** Brand-aware (only keep brands you actually stock; trim in admin later if needed). */
export const brandNepal = [
  "Samsung phone Nepal",
  "iPhone price Nepal",
  "Xiaomi Nepal",
  "Vivo smartphone Nepal",
  "OnePlus Nepal",
  "Realme Nepal",
  "Google Pixel Nepal",
] as const;

/** Long-tail blog / guide ideas (original articles beat copying news sites). */
export const contentIdeasNepal = [
  "best phone under 50000 Nepal",
  "best phone under 100000 Nepal",
  "student laptop Nepal guide",
  "second hand phone Nepal tips",
  "how to check IMEI Nepal",
] as const;

const META_KEYWORD_CAP = 24;

function uniqStrings(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of values) {
    const k = v.trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(v.trim());
    if (out.length >= META_KEYWORD_CAP) break;
  }
  return out;
}

/** Curated for `<meta name="keywords">` — short list; Google uses title, H1, content more heavily. */
export const NP_SEO_KEYWORDS_FOR_METADATA = uniqStrings([
  "SB Vision",
  "mobile phone Nepal",
  "buy smartphone Nepal",
  "online mobile shop Nepal",
  "Kathmandu",
  ...transactionalNepal,
  ...localTrustNepal,
  ...categoryNepal.slice(0, 4),
  ...brandNepal.slice(0, 3),
]);

/** Full flat list for internal reference (blogs, Google Ads, landing experiments). Not for stuffing one meta tag. */
export const NP_SEO_KEYWORD_IDEAS_FLAT = uniqStrings([
  ...transactionalNepal,
  ...localTrustNepal,
  ...categoryNepal,
  ...brandNepal,
  ...contentIdeasNepal,
  "SB Vision Nepal",
]);

export const NP_SEO_KEYWORD_CLUSTERS = {
  transactional: transactionalNepal,
  localTrust: localTrustNepal,
  category: categoryNepal,
  brand: brandNepal,
  contentIdeas: contentIdeasNepal,
} as const;
