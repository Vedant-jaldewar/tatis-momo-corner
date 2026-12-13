/** tel: link from a phone number shown on the site, or null if there is none. */
export function callLink(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  return digits ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;
}

/** Plain wa.me chat link (no pre-filled text), or null when no WhatsApp number is set. */
export function chatLink(whatsapp: string, text?: string): string | null {
  const digits = whatsapp.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
