/* Text content for the page sections. Business details (phone, address, hours, map) are NOT here –
 * they live in the database and are edited in Admin → Stalls & Settings. */

export const hero = {
  badge: "100% PURE VEG",
  titleLines: ["Craving Something", "Delicious?"] as const,
  text: "Fresh Momos, Tasty Burgers & More!",
  /** Shown under the headline – keeps the Marathi identity. */
  marathi: "चला खाऊ, गरमा गरम मोमोज!",
  whatsappMessage: "Hi Tati's Momo Corner! I would like to place an order.",
};

export const chala = {
  heading: "चला खाऊ, गरमा गरम मोमोज!",
  text: "गरमागरम मोमोज, क्रिस्पी बर्गर्स आणि भन्नाट चव — तुमच्या प्रत्येक क्रेव्हिंगसाठी Tati's Momo Corner!",
};

export const about = {
  eyebrow: "About Tati's",
  heading: "Freshly prepared. Served hot.",
  body: "Tati's Momo Corner is a 100% pure veg street-food stop at Swiss Bakery, Shreenagar. Every momo is freshly prepared, served hot with spicy chutney — along with sandwiches, burgers and crispy fries.",
  second: "Right beside us, at the same address, you will also find our second stall – भाऊचा वडापाव.",
  points: ["Freshly Prepared", "Hygienic & Clean", "Quality Ingredients", "Unique & Tasty Flavours"],
};

export const menuHeading = { eyebrow: "उपलब्ध प्रकार • Our Menu", title: "Full Menu" };

export const sunday = {
  badge: "SUNDAY SPECIAL",
  perks: "Crispy • Cheesy • Delicious",
  button: "Order this Sunday",
};

/** Owner shown beside the phone number (small, in brackets). */
export const ownerName = "Laxmikant Tatipamulwar";

/** Top navigation (id = section id on the page). */
export const navLinks = [
  { id: "top", label: "Home" },
  { id: "menu", label: "Menu" },
  { id: "special", label: "Sunday Special" },
  { id: "about", label: "About" },
  { id: "stalls", label: "Location" },
] as const;

/** Nav with the Gallery link inserted only when the owner has uploaded photos. */
export function navWithGallery(hasGallery: boolean) {
  if (!hasGallery) return [...navLinks];
  const out: { id: string; label: string }[] = [...navLinks];
  out.splice(out.findIndex((l) => l.id === "about"), 0, { id: "gallery", label: "Gallery" });
  return out;
}

/** Scrolling strip under the hero – only verified brand text. */
export const marquee = ["100% PURE VEG", "गरमा गरम", "ताजे", "चविष्ट", "भाऊचा वडापाव", "Two Stalls · One Address", "Shreenagar · Nanded"];
