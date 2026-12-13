import { Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { ownerName } from "../data/content";
import { useCatalog } from "../state/catalog";
import ActionButton from "./ActionButton";
import { InstagramIcon } from "./Icons";
import Placeholder from "./Placeholder";
import Reveal from "./Reveal";

export default function Stalls() {
  const { settings, stalls } = useCatalog();
  const mapSrc = settings.mapQuery ? `https://www.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&output=embed` : "";

  return (
    <section id="stalls" className="bg-brand-green py-16 lg:py-24">
      <div className="container-page">
        <Reveal className="text-center">
          <p className="font-display text-base font-bold text-brand-lime">Two stalls · One address</p>
          <h2 className="mt-1 font-display text-5xl font-extrabold text-white lg:text-6xl">Visit Our Stalls</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/90">
            Our Momo stall and our Vadapav stall stand <strong>right beside each other at the same address</strong>
            {settings.address ? ` – ${settings.address}` : ""}. One visit, two kinds of street food.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {stalls.map((s, i) => {
            const photo = s.photo;
            return (
              <Reveal key={s.id} delay={i * 100}>
                <article className="group h-full overflow-hidden rounded-[2rem] bg-brand-card shadow-2xl">
                  <div className="relative aspect-[16/10] overflow-hidden bg-brand-beige">
                    {photo ? (
                      <img src={photo} alt={`${s.name} – signature food`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    ) : (
                      <Placeholder />
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-brand-orange px-3 py-1 font-display text-xs font-bold uppercase tracking-wide text-white">
                      Stall {i + 1}
                    </span>
                  </div>
                  <div className="p-6">
                    <h3 className={`font-display font-extrabold text-brand-green ${/[\u0900-\u097F]/.test(s.name) ? "text-4xl leading-[1.35] sm:text-[2.6rem]" : "text-3xl leading-tight"}`}>{s.name}</h3>
                    <p className="mt-1 text-brand-ink/70">{s.tagline}</p>
                    <p className="mt-3 flex items-start gap-2 text-brand-ink/80">
                      <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                      Same address as the {i === 0 ? "second" : "first"} stall – right next to each other
                    </p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-3xl bg-white/10">
              <a
                href={settings.mapsUrl || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 flex items-center justify-center gap-2 font-display text-lg font-bold text-white/90 underline-offset-4 hover:underline"
              >
                <MapPin className="h-5 w-5" aria-hidden="true" /> Open in Google Maps
              </a>
              {mapSrc && (
                <iframe
                  title={`Map showing ${settings.businessName}`}
                  src={mapSrc}
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              )}
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-[2rem] bg-brand-card p-6 shadow-2xl sm:p-8">
              <h3 className="font-display text-3xl font-extrabold text-brand-green">Find us</h3>
              {settings.address && (
                <p className="mt-3 flex items-start gap-2 text-brand-ink/80">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  <span>
                    {settings.address}
                    {settings.addressLocal && <span className="block text-brand-ink/60">{settings.addressLocal}</span>}
                  </span>
                </p>
              )}
              {settings.hours && (
                <p className="mt-2 flex items-center gap-2 text-brand-ink/80">
                  <Clock className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" /> Open daily {settings.hours}
                </p>
              )}
              {settings.phone && (
                <p className="mt-2 flex flex-wrap items-center gap-x-2 text-brand-ink/80">
                  <Phone className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  <span className="font-bold text-brand-ink">{settings.phone}</span>
                  <span className="text-sm text-brand-ink/60">({ownerName})</span>
                </p>
              )}
              <div className="mt-5 flex flex-col gap-3">
                <ActionButton kind="directions" variant="green" className="w-full">
                  <Navigation className="h-[18px] w-[18px]" aria-hidden="true" /> Get Directions
                </ActionButton>
                <ActionButton kind="whatsapp" variant="orange" className="w-full">
                  <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" /> WhatsApp Us
                </ActionButton>
                <ActionButton kind="call" variant="outline" className="w-full">
                  <Phone className="h-[18px] w-[18px]" aria-hidden="true" /> Call Now
                </ActionButton>
              </div>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex items-center gap-3 rounded-2xl bg-brand-green/10 px-4 py-4 font-display text-[17px] font-bold text-brand-green transition hover:bg-brand-green/20"
              >
                <InstagramIcon className="h-7 w-7 text-brand-orange" />
                Follow @{settings.instagramHandle}
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
