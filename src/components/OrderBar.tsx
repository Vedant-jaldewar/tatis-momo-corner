import { ShoppingBag } from "lucide-react";
import { formatPrice } from "../lib/format";
import { useOrder } from "../state/order";

/** Sticky bottom bar on all screens once something is in the order. */
export default function OrderBar() {
  const { totals, openSheet } = useOrder();
  if (totals.count === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-3">
      <button
        type="button"
        onClick={openSheet}
        className="mx-auto flex w-full max-w-xl animate-sheet-up items-center justify-between gap-3 rounded-full bg-brand-green px-5 py-3.5 text-white shadow-[0_10px_30px_rgba(6,105,38,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
      >
        <span className="flex items-center gap-2.5 font-display text-base font-bold">
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          View order · {totals.count} item{totals.count > 1 ? "s" : ""}
        </span>
        <span className="font-display text-lg font-extrabold">
          {formatPrice(totals.pricedTotal)}
          {!totals.exact && <span aria-hidden="true">+</span>}
        </span>
      </button>
    </div>
  );
}
