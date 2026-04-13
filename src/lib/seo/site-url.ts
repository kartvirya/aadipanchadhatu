/**
 * Canonical public origin for metadata, sitemap, robots, and JSON-LD.
 * Production builds use the live domain; local/dev use NEXT_PUBLIC_APP_URL (or fallbacks).
 */

export const PRODUCTION_SITE_ORIGIN = "https://sbvision.com.np";

function ensureAbsoluteOrigin(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "http://localhost:3000";
  const noTrailingSlash = trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
  if (/^https?:\/\//i.test(noTrailingSlash)) {
    return noTrailingSlash;
  }
  return `https://${noTrailingSlash}`;
}

/** e.g. https://sbvision.com.np — no trailing slash */
export function getSiteOrigin(): string {
  if (process.env.NODE_ENV === "production") {
    return PRODUCTION_SITE_ORIGIN;
  }
  const fromEnv =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.NEXTAUTH_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "";
  return ensureAbsoluteOrigin(fromEnv || "http://localhost:3000");
}

export function getMetadataBase(): URL {
  return new URL(getSiteOrigin());
}

/** Turn a stored path or absolute URL into a full URL for Open Graph / JSON-LD. */
export function toAbsoluteUrl(href: string | null | undefined): string | undefined {
  if (!href?.trim()) return undefined;
  const h = href.trim();
  if (/^https?:\/\//i.test(h)) return h;
  const origin = getSiteOrigin();
  if (h.startsWith("//")) return `https:${h}`;
  const path = h.startsWith("/") ? h : `/${h}`;
  return `${origin}${path}`;
}
