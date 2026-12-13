import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useOrder } from "../state/order";
import OrderPanel from "./OrderPanel";

/** Slide-up sheet (phones) / right drawer (tablets+) that holds the order summary. */
export default function OrderSheet() {
  const { sheetOpen, closeSheet, totals } = useOrder();
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!sheetOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return closeSheet();
      if (e.key !== "Tab" || !panel.current) return;
      const focusables = panel.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, [sheetOpen, closeSheet]);

  if (!sheetOpen) return null;
  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label="Close order" tabIndex={-1} onClick={closeSheet} className="absolute inset-0 h-full w-full cursor-default bg-brand-ink/50" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-title"
        className="absolute inset-x-0 bottom-0 max-h-[88vh] animate-sheet-up overflow-y-auto rounded-t-[2rem] bg-brand-card p-5 shadow-2xl md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[420px] md:animate-drawer-in md:rounded-none md:rounded-l-[2rem] md:p-7"
      >
        <div className="flex items-center justify-between">
          <h2 id="order-title" className="font-display text-3xl font-extrabold text-brand-green">
            Your Order
            {totals.count > 0 && <span className="ml-2 text-lg font-bold text-brand-ink/50">({totals.count})</span>}
          </h2>
          <button
            ref={closeBtn}
            type="button"
            onClick={closeSheet}
            aria-label="Close order"
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-green/10 text-brand-green hover:bg-brand-green/20"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-3">
          <OrderPanel onDone={closeSheet} />
        </div>
      </div>
    </div>
  );
}
