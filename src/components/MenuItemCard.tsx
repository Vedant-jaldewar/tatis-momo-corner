import { Plus } from "lucide-react";
import type { Product } from "../../shared/types";
import { formatPrice } from "../lib/format";
import { useOrder } from "../state/order";
import Placeholder from "./Placeholder";
import Reveal from "./Reveal";
import Stepper from "./Stepper";

/** Photo card. The menu grid shows 2 across on phones, 3 on tablets and 4 on desktop. */
export default function MenuItemCard({ item, index }: { item: Product; index: number }) {
  const { qtyOf, add, setQty } = useOrder();
  const qty = qtyOf(item.id);
  const price = formatPrice(item.price);
  const marathi = /[ऀ-ॿ]/.test(item.name);

  return (
    <Reveal delay={(index % 4) * 70} className="h-full">
      <article
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl bg-brand-card shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover sm:rounded-3xl ${
          qty > 0 ? "ring-2 ring-brand-green" : ""
        }`}
      >
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-brand-beige">
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              width={416}
              height={317}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
            />
          ) : (
            <Placeholder />
          )}
          {item.sundaySpecial && (
            <span className="absolute left-2 top-2 rounded-full bg-brand-orange px-2.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-wide text-white shadow sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-[11px]">
              Sunday Special
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3 sm:p-4">
          <div className="flex flex-col gap-1.5 min-[1024px]:flex-row min-[1024px]:items-start min-[1024px]:justify-between min-[1024px]:gap-2">
            <div className="min-w-0">
              <h4 className={`break-words font-bold text-brand-ink ${marathi ? "font-display text-lg leading-snug sm:text-xl" : "text-[15px] leading-tight sm:text-lg"}`}>{item.name}</h4>
              {item.local && <p className="text-xs leading-snug text-brand-ink/60 sm:text-sm">{item.local}</p>}
            </div>
            <span className="w-fit shrink-0 rounded-full bg-brand-green px-2.5 py-0.5 font-display text-[15px] font-bold leading-snug text-white sm:px-3 sm:py-1 sm:text-base">
              {price || "Ask"}
            </span>
          </div>

          <div>
            {qty === 0 ? (
              <button
                type="button"
                onClick={() => add(item.id)}
                aria-label={`Add ${item.name} to your order`}
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border-2 border-brand-green px-3 font-display text-[15px] font-bold text-brand-green transition hover:bg-brand-green hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Add
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <Stepper name={item.name} qty={qty} onChange={(n) => setQty(item.id, n)} />
                {item.price !== null && (
                  <span className="hidden font-display text-base font-bold text-brand-green sm:inline">{formatPrice(item.price * qty)}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}
