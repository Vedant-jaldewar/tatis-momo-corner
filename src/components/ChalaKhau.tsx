import { chala } from "../data/content";
import { images } from "../data/images";
import { useCatalog } from "../state/catalog";
import ActionButton from "./ActionButton";
import Reveal from "./Reveal";

/** Marathi call-to-eat section: one main photo beside the text (below it on phones). */
export default function ChalaKhau() {
  const { productById } = useCatalog();
  const photo = productById("steam-veg-momos")?.image ?? images.vegMomos;
  return (
    <section id="chala-khau" className="bg-brand-cream py-16 lg:py-24">
      <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="text-center lg:text-left">
          <h2 className="font-display text-4xl font-extrabold leading-[1.25] text-brand-green sm:text-5xl lg:text-6xl">{chala.heading}</h2>
          <p className="mx-auto mt-5 max-w-xl text-xl leading-relaxed text-brand-ink/80 lg:mx-0">{chala.text}</p>
          <div className="mt-7 flex justify-center lg:justify-start">
            <ActionButton kind="scroll" target="menu" variant="orange">
              Explore Menu
            </ActionButton>
          </div>
        </Reveal>
        <Reveal delay={120} className="relative mx-auto w-full max-w-[520px]">
          <div className="absolute -inset-3 -rotate-2 rounded-[2.2rem] bg-brand-lime/30" aria-hidden="true" />
          <img
            src={photo}
            alt="Steaming hot veg momos with spicy chutney"
            className="relative aspect-[4/3] w-full rounded-[2rem] object-cover shadow-[0_20px_50px_rgba(6,105,38,0.22)] transition duration-500 hover:scale-[1.02]"
            width={520}
            height={390}
            loading="lazy"
          />
        </Reveal>
      </div>
    </section>
  );
}
