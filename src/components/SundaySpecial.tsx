import { Plus } from "lucide-react";
import { sunday } from "../data/content";
import { images } from "../data/images";
import { useCatalog } from "../state/catalog";
import { formatPrice } from "../lib/format";
import { useOrder } from "../state/order";
import ActionButton from "./ActionButton";
import Reveal from "./Reveal";

export default function SundaySpecial() {
  const { add, openSheet } = useOrder();
  const { products } = useCatalog();
  const item = products.find((p) => p.sundaySpecial);
  if (!item) return null;
  const price = formatPrice(item.price);
  const photo = item.image ?? images.logo;

  return (
    <section
      id="special"
      className="overflow-hidden py-20 lg:py-28"
      style={{ background: "linear-gradient(110deg, #eaf0d3 0%, #f9f6e7 55%, #f6e6d5 100%)" }}
    >
      <div className="container-page">
        <Reveal className="relative mx-auto max-w-[1022px]">
          {/* Huge outlined word behind the card */}
          <p
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap font-display text-[clamp(4rem,15vw,9rem)] font-extrabold uppercase leading-[0.8] text-transparent [-webkit-text-stroke:2px_#dc4421] opacity-40"
          >
            Sunday
          </p>

          <div className="relative mt-[clamp(3rem,9vw,6.5rem)] rounded-[2rem] border-[3px] border-brand-orange bg-brand-card px-6 pb-8 pt-0 shadow-[0_20px_50px_rgba(220,68,33,0.15)] sm:mt-28 md:px-10 md:py-10 md:pl-[min(46%,470px)]">
            <div className="relative -mt-16 mb-6 md:absolute md:-bottom-6 md:-top-8 md:left-[-28px] md:m-0 md:w-[min(46%,470px)]">
              <img
                src={photo}
                alt={`${item.name} – our Sunday Special`}
                className="aspect-[4/3] w-full -rotate-2 rounded-3xl border-[6px] border-brand-card object-cover shadow-2xl md:aspect-auto md:h-full"
                width={537}
                height={393}
                loading="lazy"
              />
              {price && (
                <span
                  className="absolute -right-2 -top-4 grid h-[88px] w-[88px] rotate-12 place-items-center rounded-full bg-brand-orange font-display text-3xl font-extrabold text-white shadow-xl md:-right-6"
                  aria-label={`Price ${price}`}
                >
                  {price}
                </span>
              )}
            </div>

            <div className="text-center md:text-left">
              <span className="inline-block rounded-full bg-brand-orange px-4 py-1.5 font-display text-sm font-bold uppercase text-white">
                {sunday.badge}
              </span>
              <h2 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.95] text-brand-orange sm:text-6xl">
                {item.name}
              </h2>
              <p className="mt-3 font-display text-xl font-bold text-brand-green">{sunday.perks}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                <ActionButton
                  kind="action"
                  variant="green"
                  className="normal-case tracking-normal"
                  onClick={() => {
                    add(item.id);
                    openSheet();
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" /> {sunday.button}
                </ActionButton>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
