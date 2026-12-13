import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { PlaceOrderResponse } from "../../shared/types";
import { totals, type CartLine, type CartTotals } from "../lib/order";
import { useCatalog } from "./catalog";

const STORAGE_KEY = "tatis-order-v2";
const MAX_QTY = 20;

interface OrderContextValue {
  lines: CartLine[];
  totals: CartTotals;
  qtyOf: (id: string) => number;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  /** The order that was just placed (shown as the confirmation). */
  placed: PlaceOrderResponse | null;
  setPlaced: (p: PlaceOrderResponse | null) => void;
  sheetOpen: boolean;
  openSheet: () => void;
  closeSheet: () => void;
}

const OrderContext = createContext<OrderContextValue | null>(null);

function load(): Record<string, number> {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Record<string, unknown>;
    const clean: Record<string, number> = {};
    for (const [id, qty] of Object.entries(parsed)) {
      if (typeof qty === "number" && qty > 0) clean[id] = Math.min(Math.floor(qty), MAX_QTY);
    }
    return clean;
  } catch {
    return {};
  }
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const { products, status } = useCatalog();
  const [qty, setQtyMap] = useState<Record<string, number>>(load);
  const [placed, setPlaced] = useState<PlaceOrderResponse | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Drop items that were removed from the menu since the visitor last came.
  useEffect(() => {
    if (status !== "ready") return;
    const ids = new Set(products.map((p) => p.id));
    setQtyMap((prev) => {
      const keys = Object.keys(prev);
      if (keys.every((k) => ids.has(k))) return prev;
      return Object.fromEntries(keys.filter((k) => ids.has(k)).map((k) => [k, prev[k]]));
    });
  }, [products, status]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(qty));
    } catch {
      /* storage blocked – the order still works for this visit */
    }
  }, [qty]);

  const setQty = useCallback((id: string, next: number) => {
    setQtyMap((prev) => {
      const copy = { ...prev };
      if (next <= 0) delete copy[id];
      else copy[id] = Math.min(next, MAX_QTY);
      return copy;
    });
  }, []);
  const add = useCallback((id: string) => setQtyMap((p) => ({ ...p, [id]: Math.min((p[id] ?? 0) + 1, MAX_QTY) })), []);
  const clear = useCallback(() => setQtyMap({}), []);
  const openSheet = useCallback(() => setSheetOpen(true), []);
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const value = useMemo<OrderContextValue>(() => {
    const lines: CartLine[] = products.filter((p) => qty[p.id]).map((item) => ({ item, qty: qty[item.id] }));
    return { lines, totals: totals(lines), qtyOf: (id) => qty[id] ?? 0, add, setQty, clear, placed, setPlaced, sheetOpen, openSheet, closeSheet };
  }, [products, qty, placed, sheetOpen, add, setQty, clear, openSheet, closeSheet]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder must be used inside <OrderProvider>");
  return ctx;
}
