/** 59 -> "₹59". Returns "" when no price is set so nothing is shown. */
export function formatPrice(price: number | null): string {
  if (price === null) return "";
  return `₹${Number.isInteger(price) ? price : price.toFixed(2)}`;
}
