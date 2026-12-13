import { useEffect, useMemo, useRef, useState } from "react";
import { menuHeading } from "../data/content";
import { scrollToId } from "../lib/scroll";
import { useCatalog } from "../state/catalog";
import MenuItemCard from "./MenuItemCard";
import Reveal from "./Reveal";

export default function MenuSection() {
  const { stalls, products } = useCatalog();
  const [stallId, setStallId] = useState("");
  const tabsRef = useRef<HTMLUListElement>(null);

  const stall = stalls.find((s) => s.id === stallId) ?? stalls[0];
  const groups = useMemo(() => {
    if (!stall) return [];
    return stall.categories
      .map((c) => ({ ...c, items: products.filter((p) => p.stallId === stall.id && p.categoryId === c.id).sort((a, b) => a.sort - b.sort) }))
      .filter((g) => g.items.length > 0);
  }, [stall, products]);
  const [active, setActive] = useState("");
  const activeId = groups.some((g) => `cat-${g.id}` === active) ? active : groups[0] ? `cat-${groups[0].id}` : "";

  // Highlight the category the visitor is currently reading.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), {
      rootMargin: "-30% 0px -60% 0px",
    });
    groups.forEach((g) => {
      const el = document.getElementById(`cat-${g.id}`);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [groups]);

  useEffect(() => {
    const list = tabsRef.current;
    const tab = list?.querySelector<HTMLElement>(`[data-tab="${activeId}"]`);
    if (list && tab) list.scrollTo({ left: tab.offsetLeft - list.clientWidth / 2 + tab.clientWidth / 2, behavior: "smooth" });
  }, [activeId]);

  return (
    <section id="menu" className="bg-brand-beige pb-20 pt-16 lg:pb-28 lg:pt-24">
      <div className="container-page">
        <Reveal className="text-center">
          <p className="eyebrow">{menuHeading.eyebrow}</p>
          <h2 className="section-title lg:text-6xl">{menuHeading.title}</h2>
          {stalls.length > 1 ? (
            <div role="tablist" aria-label="Choose a stall" className="mx-auto mt-8 grid max-w-3xl gap-3 text-left sm:grid-cols-2">
              {stalls.map((s) => {
                const on = s.id === stall?.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setStallId(s.id)}
                    className={`rounded-2xl border-2 px-5 py-4 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green ${
                      on ? "border-brand-green bg-brand-green text-white shadow-card" : "border-brand-green/20 bg-brand-card text-brand-green hover:border-brand-green/60"
                    }`}
                  >
                    <span className="block font-display text-xl font-extrabold leading-tight">{s.name}</span>
                    {s.tagline && <span className={`mt-0.5 block text-sm leading-snug ${on ? "text-white/85" : "text-brand-ink/65"}`}>{s.tagline}</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            stall && <p className="mt-3 text-brand-ink/70">{stall.tagline}</p>
          )}
        </Reveal>
      </div>

      <div className="sticky top-16 z-30 mt-8 border-y border-brand-green/10 bg-brand-beige py-3">
        <nav aria-label="Menu categories" className="container-page">
          <ul ref={tabsRef} className="flex gap-2 overflow-x-auto md:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {groups.map((cat) => (
              <li key={cat.id} data-tab={`cat-${cat.id}`} className="shrink-0">
                <a
                  href={`#cat-${cat.id}`}
                  aria-current={activeId === `cat-${cat.id}` ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId(`cat-${cat.id}`);
                  }}
                  className={`block rounded-full px-5 py-2 font-display text-[15px] font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green ${
                    activeId === `cat-${cat.id}` ? "bg-brand-green text-white" : "bg-brand-card text-brand-green hover:bg-brand-green/10"
                  }`}
                >
                  {cat.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="container-page mt-10">
        <div>
          {groups.length === 0 && <p className="py-10 text-center text-lg text-brand-ink/70">No items are available on this menu right now.</p>}
          {groups.map((cat, ci) => (
            <div key={cat.id} id={`cat-${cat.id}`} className="mb-14 scroll-mt-36 last:mb-0">
              <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b border-[#ccd0b3] pb-3">
                <h3 className="font-display text-3xl font-extrabold uppercase leading-none text-brand-green min-[360px]:text-4xl sm:text-5xl">
                  <span className="mr-3 align-top font-display text-lg font-bold text-brand-orange">0{ci + 1}</span>
                  {cat.title}
                </h3>
                <span className="font-display text-xl font-bold text-brand-orange">{cat.local}</span>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                {cat.items.map((item, i) => (
                  <MenuItemCard key={item.id} item={item} index={i} />
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
