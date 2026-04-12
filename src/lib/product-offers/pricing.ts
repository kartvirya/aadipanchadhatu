type OfferRow = {
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
  discountType: string;
  percentOff: unknown | null;
  salePrice: unknown | null;
  title?: string | null;
};

export function num(v: unknown): number {
  if (v == null) return 0;
  if (typeof v === "number" && !Number.isNaN(v)) return v;
  if (typeof v === "object" && v !== null && "toNumber" in v && typeof (v as { toNumber: () => number }).toNumber === "function") {
    return (v as { toNumber: () => number }).toNumber();
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function isOfferCurrentlyActive(offer: OfferRow): boolean {
  if (!offer.isActive) return false;
  const now = Date.now();
  if (offer.startsAt && new Date(offer.startsAt).getTime() > now) return false;
  if (offer.endsAt && new Date(offer.endsAt).getTime() < now) return false;
  return true;
}

/** Normalize DB / API variance (whitespace, casing). */
function discountTypeNorm(offer: OfferRow): string {
  return String(offer.discountType || "")
    .trim()
    .toLowerCase();
}

/** Sale price implied by the offer alone (not merged with store discount). */
export function offerSalePriceFromList(listPrice: number, offer: OfferRow): number | null {
  if (listPrice <= 0) return null;
  const dtype = discountTypeNorm(offer);
  if (dtype === "fixed_price" && offer.salePrice != null) {
    const s = num(offer.salePrice);
    if (s > 0 && s < listPrice) return Math.round(s * 100) / 100;
    return null;
  }
  if (dtype === "percentage" && offer.percentOff != null) {
    const pct = num(offer.percentOff);
    if (pct > 0 && pct <= 100) {
      const sale = Math.round(listPrice * (1 - pct / 100) * 100) / 100;
      if (sale < listPrice) return sale;
    }
    return null;
  }
  return null;
}

export function bestCustomerPrice(
  listPrice: number,
  existingDiscounted: number | null,
  offerPrice: number | null
): { sale: number; hasDiscount: boolean } {
  let best = listPrice;
  if (existingDiscounted != null && existingDiscounted > 0 && existingDiscounted < best) {
    best = existingDiscounted;
  }
  if (offerPrice != null && offerPrice < best) {
    best = offerPrice;
  }
  return { sale: best, hasDiscount: best < listPrice };
}

export function serializeProductForStorefront<
  T extends {
    id: string;
    price: unknown;
    discountedPrice?: unknown | null;
    variants?: Array<{
      id: string;
      price: unknown;
      discountedPrice?: unknown | null;
      [key: string]: unknown;
    }>;
    productOffer?: OfferRow | null;
    [key: string]: unknown;
  },
>(product: T): Omit<T, "productOffer"> & { id: string; offerBadge: string | null } {
  const offerRow = product.productOffer;
  const offer = offerRow && isOfferCurrentlyActive(offerRow) ? offerRow : null;
  const { productOffer: _drop, ...rest } = product;
  const offerKind = offer ? discountTypeNorm(offer) : "";
  const offerAppliesToList = offerKind === "percentage" || offerKind === "fixed_price";

  const list = num(product.price);
  const existing =
    product.discountedPrice != null && product.discountedPrice !== ""
      ? num(product.discountedPrice)
      : null;
  const fromOffer = offer && offerAppliesToList ? offerSalePriceFromList(list, offer) : null;
  const main = bestCustomerPrice(list, existing, fromOffer);

  const variants = product.variants?.map((v) => {
    const vList = num(v.price);
    const vExist =
      v.discountedPrice != null && v.discountedPrice !== "" ? num(v.discountedPrice) : null;
    const vFromOffer = offer && offerAppliesToList ? offerSalePriceFromList(vList, offer) : null;
    const vb = bestCustomerPrice(vList, vExist, vFromOffer);
    return {
      ...v,
      price: vList,
      discountedPrice: vb.hasDiscount ? vb.sale : null,
    };
  });

  const out = {
    ...(rest as Omit<T, "productOffer">),
    id: product.id,
    price: list,
    discountedPrice: main.hasDiscount ? main.sale : null,
    ...(variants ? { variants } : {}),
    offerBadge: offer?.title ?? null,
  };
  return out;
}

export function serializeProductsForStorefront<T extends Parameters<typeof serializeProductForStorefront>[0]>(
  products: T[]
): Array<Omit<T, "productOffer"> & { id: string; offerBadge: string | null }> {
  return products.map(serializeProductForStorefront);
}

export function resolveCartUnitPrice(
  product: {
    price: unknown;
    discountedPrice?: unknown | null;
    variants: Array<{
      id: string;
      price: unknown;
      discountedPrice?: unknown | null;
    }>;
    productOffer?: OfferRow | null;
  },
  variantId: string | null
): number {
  const offer =
    product.productOffer && isOfferCurrentlyActive(product.productOffer)
      ? product.productOffer
      : null;
  const offerKind = offer ? discountTypeNorm(offer) : "";
  const offerAppliesToList = offerKind === "percentage" || offerKind === "fixed_price";

  if (variantId) {
    const v = product.variants.find((x) => x.id === variantId);
    if (!v) {
      const list = num(product.price);
      const existing =
        product.discountedPrice != null && product.discountedPrice !== ""
          ? num(product.discountedPrice)
          : null;
      const fromOffer = offer && offerAppliesToList ? offerSalePriceFromList(list, offer) : null;
      return bestCustomerPrice(list, existing, fromOffer).sale;
    }
    const vList = num(v.price);
    const vExist =
      v.discountedPrice != null && v.discountedPrice !== "" ? num(v.discountedPrice) : null;
    const vFromOffer = offer && offerAppliesToList ? offerSalePriceFromList(vList, offer) : null;
    return bestCustomerPrice(vList, vExist, vFromOffer).sale;
  }

  const list = num(product.price);
  const existing =
    product.discountedPrice != null && product.discountedPrice !== ""
      ? num(product.discountedPrice)
      : null;
  const fromOffer = offer && offerAppliesToList ? offerSalePriceFromList(list, offer) : null;
  return bestCustomerPrice(list, existing, fromOffer).sale;
}
