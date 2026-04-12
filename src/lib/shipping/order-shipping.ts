/** Default delivery fee (Rs) when the cart includes any product that is not free shipping. */
export const DEFAULT_SHIPPING_FEE_RS = 100;
/** @deprecated Use DEFAULT_SHIPPING_FEE_RS */
export const DEFAULT_SHIPPING_FEE_NPR = DEFAULT_SHIPPING_FEE_RS;

/**
 * Shipping is free only when every line is a free-shipping product.
 */
export function shippingFeeForCartLines(
  lines: Array<{ productId: string; freeShipping?: boolean }>,
  defaultFee = DEFAULT_SHIPPING_FEE_RS
): number {
  if (lines.length === 0) return 0;
  const allFree = lines.every((l) => l.freeShipping === true);
  return allFree ? 0 : defaultFee;
}
