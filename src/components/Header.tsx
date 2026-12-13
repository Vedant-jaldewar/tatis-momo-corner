import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { navWithGallery } from "../data/content";
import { images } from "../data/images";
import { scrollToId } from "../lib/scroll";
import { showToast } from "../lib/toast";
import { useCatalog } from "../state/catalog";
import { useOrder } from "../state/order";

export default function Header() {
  const [open, setOpen] = useState(false);
  const navLinks = navWithGallery(useCatalog().gallery.length > 0);
  const { totals, openSheet } = useOrder();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const orderNow = () => {
    if (totals.count > 0) return openSheet();
    showToast("Pick your favourites from the menu, then tap Order.");
    scrollToId("menu");
  };

  const go = (id: string) => {
    // Close the mobile menu first: it pushes the page down while open, so scrolling before it
    // collapses would overshoot the target.
    const wasOpen = open;
    setOpen(false);
    if (wasOpen) requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(id)));
    else scrollToId(id);
  };

  return (
    <div className="sticky top-0 z-40 border-b border-white/10 bg-[#055a20] shadow-[0_2px_12px_rgba(3,46,18,.25)]">
      <a
        href="#menu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-brand-green focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to menu
      </a>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="Tati's Momo Corner – back to top"
        >
          <img src={images.logo} alt="" width={40} height={40} className="h-10 w-10 rounded-full ring-2 ring-white/30" />
          <span className="font-display text-[15px] font-extrabold leading-tight text-white sm:text-lg sm:leading-none">
            TATI'S <span className="text-brand-lime">MOMO</span> CORNER
          </span>
        </a>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(l.id);
                  }}
                  className="whitespace-nowrap rounded-full px-3 py-2 font-display text-[15px] font-bold text-white/90 transition hover:bg-white/15 hover:text-white xl:px-4"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={orderNow}
            className="relative inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-brand-orange px-4 font-display text-[15px] font-bold uppercase tracking-wide text-white shadow-md transition hover:bg-[#c53a19] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5"
            aria-label={totals.count > 0 ? `Order now, ${totals.count} item${totals.count === 1 ? "" : "s"} in your order` : "Order now"}
          >
            <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="hidden min-[400px]:inline">Order Now</span>
            {totals.count > 0 && (
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-white px-1.5 text-sm font-bold text-brand-orange">
                {totals.count}
              </span>
            )}
          </button>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border-2 border-white/70 text-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="animate-fade-up border-t border-white/10 bg-[#055a20] lg:hidden">
          <ul className="container-page py-2">
            {navLinks.map((l) => (
              <li key={l.id} className="border-b border-white/10 last:border-0">
                <a
                  href={`#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(l.id);
                  }}
                  className="block py-3.5 font-display text-2xl font-bold text-white"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
