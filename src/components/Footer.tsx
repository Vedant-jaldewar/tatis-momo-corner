import { Clock, MapPin, Phone } from "lucide-react";
import { navWithGallery, ownerName } from "../data/content";
import { images } from "../data/images";
import { scrollToId } from "../lib/scroll";
import { callLink } from "../lib/contact";
import { useCatalog } from "../state/catalog";
import { InstagramIcon } from "./Icons";

export default function Footer() {
  const { settings, gallery } = useCatalog();
  const navLinks = navWithGallery(gallery.length > 0);
  const tel = callLink(settings.phone);
  return (
    <footer className="bg-brand-cream pb-28 pt-12">
      <div className="container-page grid gap-8 text-center md:grid-cols-3 md:text-left">
        <div>
          <img src={images.logo} alt="" className="mx-auto h-16 w-16 rounded-full md:mx-0" width={64} height={64} />
          <p className="mt-3 font-display text-xl font-extrabold text-brand-green">{settings.businessName}</p>
          <p className="text-sm text-brand-ink/70">100% pure veg · Freshly made · Nanded</p>
        </div>
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-0 md:flex-col md:justify-start">
          {navLinks.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(l.id);
                }}
                className="inline-flex min-h-[44px] items-center font-display text-[15px] font-bold text-brand-green hover:underline md:min-h-[36px]"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <ul className="space-y-1 text-brand-ink/80 md:space-y-2">
          {settings.address && (
            <li className="flex items-start justify-center gap-2 md:justify-start">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" /> {settings.address}
            </li>
          )}
          {settings.hours && (
            <li className="flex items-center justify-center gap-2 md:justify-start">
              <Clock className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" /> {settings.hours}
            </li>
          )}
          {tel && (
            <li className="flex flex-wrap items-center justify-center gap-x-2 md:justify-start">
              <Phone className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
              <a href={tel} className="inline-flex min-h-[44px] items-center whitespace-nowrap hover:underline md:min-h-0">{settings.phone}</a>
              <span className="whitespace-nowrap text-sm text-brand-ink/60">({ownerName})</span>
            </li>
          )}
          <li className="flex items-center justify-center gap-2 md:justify-start">
            <InstagramIcon className="h-4 w-4 shrink-0 text-brand-orange" />
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center hover:underline md:min-h-0">
              @{settings.instagramHandle}
            </a>
          </li>
        </ul>
      </div>
      <p className="container-page mt-8 border-t border-brand-green/10 pt-5 text-center text-sm text-brand-ink/60">
        © {new Date().getFullYear()} {settings.businessName}, Shreenagar, Nanded ·{" "}
        <a href="/admin" className="inline-flex min-h-[44px] items-center underline-offset-2 hover:underline">Owner login</a>
      </p>
    </footer>
  );
}
