import { redirect } from "next/navigation";

/**
 * Legacy / mistaken storefront links used `/categories/<slug>`.
 * The shop filters categories on `/shop-with-sidebar?category=<slug-or-id>`.
 */
export default async function CategoryStorefrontRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/shop-with-sidebar?category=${encodeURIComponent(slug)}`);
}
