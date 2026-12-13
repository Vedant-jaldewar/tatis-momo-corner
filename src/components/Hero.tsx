import { Leaf } from "lucide-react";
import { hero } from "../data/content";
import { images } from "../data/images";
import { useCatalog } from "../state/catalog";
import { useOrder } from "../state/order";
import ActionButton from "./ActionButton";

/**
 * Hero: text + buttons on the left, one large food photograph on the right (cream + green).
 * The photo can be replaced in Admin → Stalls & Settings → "Hero picture". Use a wide, light-background
 * photo (16:9, 1600 px or more) with the plate on the right side.
 * Phones: text on top, photo below it (whole plate stays visible, nothing overlaps the text).
 */
export default function Hero() {
  const { settings } = useCatalog();
  const { totals, openSheet } = useOrder();
  const photo = settings.heroImage || images.heroFood;

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#f9f6e7_0%,#f1ece0_55%,#ebe4d9_100%)] lg:flex lg:min-h-[540px] lg:items-center lg:bg-[linear-gradient(90deg,#f9f6e7_0%,#f1ece0_45%,#ebe4d9_100%)]"
    >
      {/* Text */}
      <div className="container-page relative z-10 pb-2 pt-10 sm:pt-14 lg:absolute lg:inset-0 lg:flex lg:items-center lg:pb-0 lg:pt-0">
        <div className="animate-fade-up mx-auto max-w-2xl text-center lg:mx-0 lg:max-w-[34rem] lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-brand-green px-4 py-1 font-display text-sm font-bold tracking-wide text-brand-green sm:text-[15px]">
            <Leaf className="h-4 w-4" aria-hidden="true" /> {hero.badge}
          </span>

          <h1 id="hero-title" className="mt-5 font-display text-[clamp(2.4rem,9vw,4.6rem)] font-extrabold uppercase leading-[0.98] tracking-tight text-brand-green">
            {hero.titleLines[0]} <span className="block text-brand-orange">{hero.titleLines[1]}</span>
          </h1>

          <p className="mt-4 font-display text-xl font-semibold text-brand-ink sm:text-2xl">{hero.text}</p>
          <p className="mt-2 font-display text-lg font-bold text-brand-green">{hero.marathi}</p>

          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start">
            {totals.count > 0 ? (
              <ActionButton kind="action" variant="orange" onClick={openSheet} className="sm:min-w-[220px]">
                Order on WhatsApp
              </ActionButton>
            ) : (
              <ActionButton kind="whatsapp" variant="orange" message={hero.whatsappMessage} className="sm:min-w-[220px]">
                Order on WhatsApp
              </ActionButton>
            )}
            <ActionButton kind="scroll" target="menu" variant="outline" className="sm:min-w-[180px]">
              Explore Menu
            </ActionButton>
          </div>
        </div>
      </div>

      {/* Photo */}
      <div className="relative mt-2 overflow-hidden lg:mt-0 sm:ml-auto sm:w-[78%] lg:mt-0 lg:w-[54%] xl:w-[54%] xl:max-w-[980px]">
        <img
          src={photo}
          alt="Golden momos served with spicy red chutney"
          width={997}
          height={756}
          className="hero-photo-fade block h-auto w-full"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
