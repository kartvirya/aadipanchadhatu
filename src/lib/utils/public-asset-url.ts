/**
 * If a stored URL is absolute but points at this app's uploads or file API,
 * return a same-origin path so it works on any deployed host (and avoids
 * broken http://localhost/... links saved from local admin).
 */
export function normalizeStoreAssetUrl(url: string | null | undefined): string | undefined {
  if (!url?.trim()) return undefined;
  let t = url.trim();
  if (t.startsWith("//")) {
    t = `https:${t}`;
  }
  if (t.startsWith("/")) return t;
  try {
    const u = new URL(t);
    const p = u.pathname;
    if (p.startsWith("/api/") || p.startsWith("/uploads")) {
      return `${p}${u.search}`;
    }
  } catch {
    /* keep original */
  }
  return t;
}
