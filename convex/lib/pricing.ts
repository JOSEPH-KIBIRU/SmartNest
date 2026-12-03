/**
 * Pricing rules live on the server so the client cannot choose what it pays.
 * All amounts are in Kenyan shillings (whole numbers).
 */
export const VAT_RATE = 0.16;
export const SHIPPING_FEE = 299;
export const FREE_SHIPPING_THRESHOLD = 50_000;

export type OrderTotals = {
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
};

export function calculateTotals(subtotal: number): OrderTotals {
  const safeSubtotal = Math.max(0, Math.round(subtotal));
  const shipping =
    safeSubtotal === 0 || safeSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_FEE;
  const tax = Math.round(safeSubtotal * VAT_RATE);
  return {
    subtotal: safeSubtotal,
    shipping,
    tax,
    total: safeSubtotal + shipping + tax,
  };
}
