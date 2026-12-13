import { Minus, Plus } from "lucide-react";

interface Props {
  name: string;
  qty: number;
  onChange: (qty: number) => void;
  size?: "md" | "sm";
}

/** − 2 +  quantity control. Reaching 0 removes the item from the order. */
export default function Stepper({ name, qty, onChange, size = "md" }: Props) {
  const box = size === "md" ? "h-10 w-10" : "h-8 w-8";
  const btn = `${box} grid place-items-center rounded-full bg-brand-green text-white transition hover:bg-[#055a20] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green`;
  return (
    <div className="inline-flex items-center gap-2" role="group" aria-label={`Quantity of ${name}`}>
      <button type="button" className={btn} aria-label={`Remove one ${name}`} onClick={() => onChange(qty - 1)}>
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="min-w-[1.75rem] text-center font-display text-lg font-bold text-brand-ink" aria-live="polite">
        {qty}
      </span>
      <button type="button" className={btn} aria-label={`Add one more ${name}`} onClick={() => onChange(qty + 1)}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
