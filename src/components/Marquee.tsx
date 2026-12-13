import { Leaf } from "lucide-react";
import { marquee } from "../data/content";

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {marquee.map((text) => (
        <li key={text} className="flex items-center">
          <span
            className={`whitespace-nowrap px-5 text-brand-cream/85 sm:px-8 ${
              /[\u0900-\u097F]/.test(text)
                ? "font-display text-[14px] font-semibold sm:text-[15px]"
                : "font-body text-[11.5px] font-semibold uppercase tracking-[0.2em] sm:text-[12.5px]"
            }`}
          >
            {text}
          </span>
          <Leaf className="h-3 w-3 text-brand-lime/80" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}

/** Slow scrolling brand strip. Stops for visitors who prefer reduced motion. */
export default function Marquee() {
  return (
    <div className="overflow-hidden bg-[#055a20] py-2.5 sm:py-3" role="presentation">
      <div className="marquee-track flex w-max">
        <Row />
        <Row hidden />
        <Row hidden />
        <Row hidden />
      </div>
    </div>
  );
}
