import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCatalog } from "../state/catalog";
import Reveal from "./Reveal";

/** Food Gallery – photographs come from Admin → Gallery. Hidden when there are none. */
export default function Gallery() {
  const { gallery } = useCatalog();
  const [open, setOpen] = useState<number | null>(null);
  const n = gallery.length;
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, step]);

  if (n === 0) return null;
  const cur = open === null ? null : gallery[open];

  return (
    <section id="gallery" className="bg-brand-cream py-16 lg:py-24">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Fresh from our stalls</p>
          <h2 className="section-title">Food Gallery</h2>
        </Reveal>
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {gallery.map((g, i) => (
            <li key={g.id} className="min-w-0">
              <Reveal delay={(i % 3) * 80}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={g.caption ? `Open photo: ${g.caption}` : `Open photo ${i + 1}`}
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-brand-beige shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline focus-visible:outline-4 focus-visible:outline-brand-orange sm:rounded-3xl"
                >
                  <img src={g.url} alt={g.caption || "Food at Tati's Momo Corner"} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-green/80 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                  {g.caption && (
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-3 p-3 text-left font-display text-sm font-bold text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:p-4 sm:text-lg">
                      {g.caption}
                    </span>
                  )}
                </button>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      {cur && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[70] flex animate-fade-up items-center justify-center bg-black/85 p-4" onClick={() => setOpen(null)}>
          <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img src={cur.url} alt={cur.caption || "Food photo"} className="max-h-[80vh] max-w-full rounded-2xl object-contain" />
            {cur.caption && <figcaption className="mt-3 text-center font-display text-lg font-bold text-white">{cur.caption}</figcaption>}
          </figure>
          <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white text-brand-green">
            <X className="h-6 w-6" />
          </button>
          {n > 1 && (
            <>
              <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-green sm:left-5">
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-green sm:right-5">
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
