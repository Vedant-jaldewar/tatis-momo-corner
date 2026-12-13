import type { ReactNode } from "react";
import { callLink, chatLink } from "../lib/contact";
import { showToast } from "../lib/toast";
import { useCatalog } from "../state/catalog";

type Variant = "green" | "orange" | "outline" | "white";
type Kind = "scroll" | "whatsapp" | "call" | "directions" | "action";

interface Props {
  kind: Kind;
  variant: Variant;
  children: ReactNode;
  /** kind="scroll": id of the section to scroll to (without #). */
  target?: string;
  /** kind="whatsapp": custom pre-filled message. */
  message?: string;
  /** kind="action": click handler. */
  onClick?: () => void;
  className?: string;
}

const variants: Record<Variant, string> = {
  green: "bg-brand-green text-white hover:bg-[#055a20]",
  orange: "bg-brand-orange text-white hover:bg-[#c53a19]",
  outline: "border-2 border-brand-green bg-transparent text-brand-green hover:bg-brand-green hover:text-white",
  white: "border-2 border-white bg-transparent text-white hover:bg-white hover:text-brand-green",
};

const base =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 font-display text-[15px] font-bold uppercase tracking-wide " +
  "transition duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green";

const missingMessage = {
  whatsapp: "WhatsApp number is not set yet. The owner can add it in Admin → Stalls & Settings.",
  call: "Phone number is not set yet. The owner can add it in Admin → Stalls & Settings.",
  directions: "Map link is not set yet. The owner can add it in Admin → Stalls & Settings.",
};

/**
 * One button component for every call-to-action. Contact details come from the database
 * (Admin → Stalls & Settings). If one is missing the button dims and explains itself.
 */
export default function ActionButton({ kind, variant, children, target, message, onClick, className = "" }: Props) {
  const { settings } = useCatalog();
  const classes = `${base} ${variants[variant]} ${className}`;

  if (kind === "action") {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {children}
      </button>
    );
  }

  if (kind === "scroll") {
    return (
      <a
        href={`#${target}`}
        className={classes}
        onClick={(e) => {
          const el = target ? document.getElementById(target) : null;
          if (el) {
            e.preventDefault();
            el.scrollIntoView({ behavior: "smooth", block: "start" });
            history.replaceState(null, "", `#${target}`);
          }
        }}
      >
        {children}
      </a>
    );
  }

  const href = kind === "whatsapp" ? chatLink(settings.whatsapp, message) : kind === "call" ? callLink(settings.phone) : settings.mapsUrl || null;
  if (!href) {
    return (
      <button
        type="button"
        aria-disabled="true"
        title={missingMessage[kind]}
        className={`${classes} cursor-not-allowed opacity-50 hover:translate-y-0 hover:shadow-none`}
        onClick={() => showToast(missingMessage[kind])}
      >
        {children}
      </button>
    );
  }
  const external = kind !== "call";
  return (
    <a href={href} className={classes} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}
