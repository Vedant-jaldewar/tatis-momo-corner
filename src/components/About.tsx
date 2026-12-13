import { Leaf } from "lucide-react";
import { about } from "../data/content";
import { images } from "../data/images";
import { useCatalog } from "../state/catalog";
import Reveal from "./Reveal";

export default function About() {
  const { settings } = useCatalog();
  return (
    <section id="about" className="bg-brand-beige py-16 lg:py-24">
      <div className="container-page grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <Reveal className="relative mx-auto w-full max-w-[520px]">
          <img
            src={settings.aboutImage || images.aboutDefault}
            alt="Freshly prepared crispy fried momos"
            className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-card-hover"
            width={520}
            height={390}
            loading="lazy"
          />
          <img
            src={images.logo}
            alt=""
            className="absolute -bottom-6 -right-3 w-24 rounded-full border-4 border-brand-beige shadow-xl sm:-right-6 sm:w-28"
            width={112}
            height={112}
            loading="lazy"
          />
        </Reveal>
        <Reveal delay={100}>
          <p className="eyebrow">{about.eyebrow}</p>
          <h2 className="section-title lg:text-6xl">{about.heading}</h2>
          <p className="mt-4 text-lg leading-relaxed text-brand-ink/80">{about.body}</p>
          <p className="mt-3 text-lg leading-relaxed text-brand-ink/80">{about.second}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {about.points.map((p) => (
              <li key={p} className="flex items-center gap-3 rounded-2xl bg-brand-card px-4 py-3 font-display text-lg font-bold text-brand-green shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover">
                <Leaf className="h-5 w-5 shrink-0 text-brand-lime" aria-hidden="true" /> {p}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
