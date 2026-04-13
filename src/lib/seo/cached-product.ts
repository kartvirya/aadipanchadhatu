import { cache } from "react";
import { getProductBySlug } from "@/lib/services/product.service";

/** Dedupes DB work between `generateMetadata` and the PDP server tree. */
export const getCachedPublishedProductBySlug = cache(async (slug: string) => {
  const p = await getProductBySlug(slug);
  if (!p || p.status !== "published") return null;
  return p;
});
