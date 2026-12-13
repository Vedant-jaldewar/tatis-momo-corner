import type { Product } from "../../shared/types";

export interface CartLine {
  item: Product;
  qty: number;
}

export interface CartTotals {
  count: number;
  /** Sum of the items that have a price. */
  pricedTotal: number;
  /** How many selected units have no price yet. */
  unpricedItems: number;
  /** True only when every selected item has a price (total is exact). */
  exact: boolean;
}

export function totals(lines: CartLine[]): CartTotals {
  let count = 0;
  let pricedTotal = 0;
  let unpricedItems = 0;
  for (const { item, qty } of lines) {
    count += qty;
    if (item.price === null) unpricedItems += qty;
    else pricedTotal += item.price * qty;
  }
  return { count, pricedTotal, unpricedItems, exact: count > 0 && unpricedItems === 0 };
}
