import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, MessageCircle, ShoppingBag, Trash2 } from "lucide-react";
import { api } from "../lib/api";
import { formatPrice } from "../lib/format";
import { useCatalog } from "../state/catalog";
import { useOrder } from "../state/order";
import Placeholder from "./Placeholder";
import Stepper from "./Stepper";

const CUSTOMER_KEY = "tatis-customer-v1";

function savedCustomer(): { name: string; phone: string } {
  try {
    return { name: "", phone: "", ...JSON.parse(localStorage.getItem(CUSTOMER_KEY) ?? "{}") };
  } catch {
    return { name: "", phone: "" };
  }
}

const field =
  "mt-1 w-full rounded-xl border-2 border-brand-green/20 bg-white px-4 py-3 text-base text-brand-ink outline-none transition focus:border-brand-green";

/**
 * Order summary → customer details → confirmation (with WhatsApp button).
 * Used inline next to the menu (desktop) and inside the sheet (phones/tablets).
 */
export default function OrderPanel({ onDone }: { onDone?: () => void }) {
  const { lines, totals, setQty, clear, placed, setPlaced } = useOrder();
  const { reload } = useCatalog();
  const [step, setStep] = useState<"cart" | "details">("cart");
  const [confirmClear, setConfirmClear] = useState(false);
  const [name, setName] = useState(() => savedCustomer().name);
  const [phone, setPhone] = useState(() => savedCustomer().phone);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (placed) {
    const { order, whatsappUrl } = placed;
    return (
      <div className="py-4 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-brand-green" aria-hidden="true" />
        <p className="mt-3 font-display text-2xl font-extrabold text-brand-green">Order placed!</p>
        <p className="mt-1 text-brand-ink/80">
          Your order number is <strong className="font-display text-xl text-brand-orange">{order.number}</strong>
        </p>
        <p className="mt-2 text-sm text-brand-ink/70">
          Total {formatPrice(order.total)}
          {order.unpricedItems > 0 && " + items whose price will be confirmed"}. Pay at the stall when you collect.
        </p>
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-brand-orange px-6 font-display text-[15px] font-bold uppercase tracking-wide text-white transition hover:-translate-y-0.5 hover:bg-[#c53a19] hover:shadow-lg"
          >
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" /> Send order on WhatsApp
          </a>
        ) : (
          <p role="alert" className="mt-5 rounded-2xl border-2 border-dashed border-brand-orange px-4 py-3 text-sm">
            Your order is saved with the stall. WhatsApp is not set up yet, so please quote <strong>{order.number}</strong> when you arrive.
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setPlaced(null);
            setStep("cart");
            onDone?.();
          }}
          className="mt-3 rounded-full px-4 py-2 font-bold text-brand-green hover:bg-brand-green/10"
        >
          Done
        </button>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center px-4 py-8 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-green/10 text-brand-green">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-4 font-display text-xl font-bold text-brand-green">Your order is empty</p>
        <p className="mt-1 text-brand-ink/70">Tap “Add” on any dish and it will appear here.</p>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.placeOrder({
        customer: { name, phone, note },
        items: lines.map((l) => ({ productId: l.item.id, qty: l.qty })),
      });
      try {
        localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ name, phone }));
      } catch {
        /* ignore */
      }
      setPlaced(res);
      clear();
      setNote("");
      setStep("cart");
    } catch (err) {
      setError((err as Error).message);
      reload(); // the menu may have changed (item sold out / price edited)
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <ul className="divide-y divide-brand-green/10">
        {lines.map(({ item, qty }) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
              {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" width={56} height={56} /> : <Placeholder />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold leading-tight text-brand-ink">{item.name}</p>
              <p className="text-sm text-brand-ink/60">{item.price === null ? "Price to be confirmed" : `${formatPrice(item.price)} each`}</p>
              <div className="mt-1.5">
                <Stepper name={item.name} qty={qty} onChange={(n) => setQty(item.id, n)} size="sm" />
              </div>
            </div>
            <p className="shrink-0 font-display text-lg font-bold text-brand-green">{item.price === null ? "—" : formatPrice(item.price * qty)}</p>
          </li>
        ))}
      </ul>

      <dl className="mt-3 rounded-2xl bg-brand-green/10 px-4 py-3">
        <div className="flex items-baseline justify-between">
          <dt className="font-display text-base font-bold text-brand-green">{totals.exact ? "Total" : "Total of priced items"}</dt>
          <dd className="font-display text-2xl font-extrabold text-brand-green">{formatPrice(totals.pricedTotal) || "₹0"}</dd>
        </div>
        {!totals.exact && (
          <p className="mt-1 text-sm text-brand-ink/70">
            {totals.unpricedItems} selected item{totals.unpricedItems > 1 ? "s have" : " has"} no listed price yet – the final amount will be
            confirmed by the stall.
          </p>
        )}
      </dl>

      {step === "cart" ? (
        <>
          <button
            type="button"
            onClick={() => setStep("details")}
            className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-brand-green px-6 font-display text-[15px] font-bold uppercase tracking-wide text-white transition hover:-translate-y-0.5 hover:bg-[#055a20] hover:shadow-lg"
          >
            Continue
          </button>
          <div className="mt-3 flex justify-end text-sm">
            {confirmClear ? (
              <span className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    clear();
                    setConfirmClear(false);
                  }}
                  className="rounded-full bg-brand-orange px-3 py-2 font-bold text-white"
                >
                  Yes, clear
                </button>
                <button type="button" onClick={() => setConfirmClear(false)} className="rounded-full px-3 py-2 font-bold text-brand-ink/70">
                  Keep
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-bold text-brand-ink/60 hover:bg-brand-orange/10 hover:text-brand-orange"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
              </button>
            )}
          </div>
        </>
      ) : (
        <form onSubmit={submit} className="mt-4" noValidate>
          <button type="button" onClick={() => setStep("cart")} className="mb-2 inline-flex items-center gap-1 text-sm font-bold text-brand-green hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Edit items
          </button>
          <label className="block font-bold text-brand-ink">
            Your name
            <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} required />
          </label>
          <label className="mt-3 block font-bold text-brand-ink">
            Mobile number
            <input
              className={field}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              autoComplete="tel"
              placeholder="10-digit number"
              maxLength={20}
              required
            />
          </label>
          <label className="mt-3 block font-bold text-brand-ink">
            Note <span className="font-normal text-brand-ink/60">(optional)</span>
            <textarea className={`${field} resize-none`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Less spicy, pickup time…" />
          </label>
          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-brand-orange/10 px-3 py-2 text-sm font-bold text-brand-orange">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 font-display text-[15px] font-bold uppercase tracking-wide text-white transition hover:-translate-y-0.5 hover:bg-[#c53a19] hover:shadow-lg disabled:opacity-60"
          >
            {busy ? "Placing order…" : "Place order"}
          </button>
          <p className="mt-2 text-center text-xs text-brand-ink/60">Pickup at the stall · pay when you collect</p>
        </form>
      )}
    </div>
  );
}
