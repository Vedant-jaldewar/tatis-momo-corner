/* =====================================================================
 *  FIRST-RUN DATA. Used only the first time the server starts (when
 *  data/db.json does not exist yet). After that, everything is edited
 *  from the Admin dashboard (/admin) – editing this file changes nothing.
 *
 *  Menu + prices: copied from the printed Tati's Momo Corner menu card.
 *  Contact / hours / map: copied from the business Instagram profile & posts.
 *  Items with image: null show a branded placeholder until a photo is uploaded.
 * ===================================================================== */
import type { Category, Product, Settings, Stall } from "../shared/types";

export const seedSettings: Settings = {
  businessName: "Tati's Momo Corner",
  address: "Shreenagar, Near Swiss Bakery, Nanded, Maharashtra",
  addressLocal: "स्विस बेकरी जवळ, श्रीनगर, नांदेड",
  phone: "+91 73506 20720",
  whatsapp: "917350620720",
  hours: "2:30 PM – 10:00 PM",
  mapsUrl: "https://maps.app.goo.gl/DpH8sfBGZ2JJFCqL8",
  mapQuery: "Swiss Bakery, Shreenagar, Nanded, Maharashtra",
  instagramHandle: "tatis_momo_corner",
  instagramUrl: "https://www.instagram.com/tatis_momo_corner/",
};

const momoCategories: Category[] = [
  { id: "momos", title: "Momos", local: "मोमोज" },
  { id: "burgers", title: "Burgers", local: "बर्गर" },
  { id: "french-fries", title: "French Fries", local: "फ्रेंच फ्राईज" },
  { id: "sandwiches", title: "Sandwiches", local: "सँडविच" },
  { id: "specials", title: "Specials", local: "स्पेशल" },
];

export const vadapavCategories: Category[] = [
  { id: "vadapav", title: "वडापाव", local: "" },
  { id: "snacks", title: "स्नॅक्स", local: "" },
];

export const seedStalls: Stall[] = [
  {
    id: "momo",
    name: "Tati's Momo Corner",
    tagline: "100% pure veg momos, burgers, sandwiches & fries",
    photo: "/uploads/card-momos-v2.jpg",
    categories: momoCategories,
  },
  {
    id: "vadapav",
    name: "भाऊचा वडापाव",
    tagline: "आमचा दुसरा स्टॉल – टाटीज मोमो कॉर्नरच्या अगदी शेजारी",
    photo: "/uploads/bhaucha-vadapav.jpg",
    categories: vadapavCategories,
  },
];

/* [id, category, name, local name, price | null, image file in server/seed-images | null, flags] */
type Row = [string, string, string, string, number | null, string | null, { sunday?: boolean }?];

const momoRows: Row[] = [
  ["steam-veg-momos", "momos", "Veg Steam Momos", "व्हेज मोमोज", 59, "veg-momos.jpg"],
  ["steam-paneer-momos", "momos", "Steam Paneer Momos", "पनीर मोमोज", 79, "paneer-momos.jpg"],
  ["steam-corn-cheese-momos", "momos", "Steam Corn Cheese Momos", "कॉर्न चीज मोमोज", 119, "paneer-momos.jpg"],
  ["fry-veg-momos", "momos", "Veg Fry Momos", "व्हेज फ्राय मोमोज", 79, "veg-fry-momos.jpg"],
  ["fry-paneer-momos", "momos", "Fry Paneer Momos", "पनीर फ्राय मोमोज", 99, "paneer-fry-momos.jpg"],
  ["fry-corn-cheese-momos", "momos", "Fry Corn Cheese Momos", "कॉर्न चीज फ्राय मोमोज", 119, "paneer-fry-momos.jpg"],
  ["kurkure-veg-momos", "momos", "Veg Kurkure Momos", "कुरकुरे मोमोज", 129, "veg-kurkure-momos.jpg"],
  ["kurkure-paneer-momos", "momos", "Special Kurkure Paneer Momos", "पनीर कुरकुरे मोमोज", 129, "paneer-kurkure-momos.jpg"],
  ["creamy-momos", "momos", "Special Creamy Momos", "क्रीमी मोमोज", 129, "veg-momos.jpg"],

  ["veg-burger", "burgers", "Veg Burger", "व्हेज बर्गर", 50, "veg-burger.jpg"],
  ["veg-cheese-burger", "burgers", "Veg Cheese Burger", "व्हेज चीज बर्गर", 60, "veg-cheese-burger.jpg"],
  ["paneer-burger", "burgers", "Paneer Burger", "पनीर बर्गर", 70, "paneer-burger.jpg"],
  ["paneer-cheese-burger", "burgers", "Paneer Cheese Burger", "पनीर चीज बर्गर", 80, "paneer-cheese-burger.jpg"],
  ["paneer-schezwan-burger", "burgers", "Paneer Schezwan Burger", "पनीर शेजवान बर्गर", 80, "schezwan-burger.jpg"],
  ["momo-corner-special-burger", "burgers", "Momo Corner Special Burger", "मोमो कॉर्नर स्पेशल बर्गर", 90, "paneer-cheese-burger.jpg"],
  ["sunday-special-paneer-burger", "burgers", "Sunday Special Paneer Burger", "संडे स्पेशल पनीर बर्गर", 80, "paneer-burger.jpg", { sunday: true }],

  ["plain-french-fries", "french-fries", "Plain French Fries", "प्लेन फ्राईज", 59, "salted-fries.jpg"],
  ["masala-french-fries", "french-fries", "Masala French Fries", "मसाला फ्राईज", 70, "masala-fries.jpg"],
  ["peri-peri-french-fries", "french-fries", "Peri Peri French Fries", "पेरी पेरी फ्राईज", 89, "peri-peri-fries.jpg"],
  ["mayo-french-fries", "french-fries", "Mayo French Fries", "मेयो फ्राईज", 89, "salted-fries.jpg"],
  ["schezwan-french-fries", "french-fries", "Schezwan French Fries", "शेजवान फ्राईज", 79, "masala-fries.jpg"],
  ["cheese-french-fries", "french-fries", "Cheese French Fries", "चीज फ्राईज", 89, "cheese-fries.jpg"],

  ["veg-sandwich", "sandwiches", "Veg Sandwich", "व्हेज सँडविच", 40, "veg-sandwich.jpg"],
  ["veg-corn-sandwich", "sandwiches", "Veg Corn Sandwich", "व्हेज कॉर्न सँडविच", 45, "veg-sandwich.jpg"],
  ["cheese-grill-sandwich", "sandwiches", "Cheese Grill Sandwich", "चीज ग्रिल सँडविच", 60, "veg-cheese-sandwich.jpg"],
  ["cheese-corn-sandwich", "sandwiches", "Cheese Corn Sandwich", "चीज कॉर्न सँडविच", 80, "veg-cheese-sandwich.jpg"],
  ["cheese-paneer-sandwich", "sandwiches", "Cheese Paneer Sandwich", "चीज पनीर सँडविच", 80, "paneer-cheese-sandwich.jpg"],
  ["cheese-paneer-tikka-sandwich", "sandwiches", "Cheese Paneer Tikka Sandwich", "चीज पनीर टिक्का सँडविच", 95, "paneer-tikka-sandwich.jpg"],
  ["paneer-sandwich", "sandwiches", "Paneer Sandwich", "पनीर सँडविच", 60, "paneer-sandwich.jpg"],
  ["paneer-tikka-sandwich", "sandwiches", "Paneer Tikka Sandwich", "पनीर टिक्का सँडविच", 85, "paneer-tikka-sandwich.jpg"],
  ["paneer-corn-sandwich", "sandwiches", "Paneer Corn Sandwich", "पनीर कॉर्न सँडविच", 85, "paneer-sandwich.jpg"],
  ["chocolate-sandwich", "sandwiches", "Chocolate Sandwich", "चॉकलेट सँडविच", 55, "chocolate-sandwich.jpg"],
  ["chocolate-cheese-sandwich", "sandwiches", "Chocolate Cheese Sandwich", "चॉकलेट चीज सँडविच", 60, "chocolate-sandwich.jpg"],

  ["paneer-kurkure", "specials", "Paneer Kurkure", "पनीर कुरकुरे", 109, "paneer-kurkure-momos.jpg"],
  ["cheese-baked-momos", "specials", "Cheese Baked Momos", "चीज बेक्ड मोमोज", 149, "paneer-momos.jpg"],
];

/* Vadapav stall menu (prices supplied by the owner). Only the single vadapav has a photo so far – add the rest in Admin. */
export const vadapavRows: Row[] = [
  ["single-vadapav", "vadapav", "सिंगल वडापाव", "", 15, "bhaucha-vadapav.jpg"],
  ["double-vadapav", "vadapav", "वडापाव प्लेट", "", 30, "vadapav-plate.jpg"],
  ["bread-pakoda", "snacks", "ब्रेड पकोडा", "", 20, "bread-pakoda.jpg"],
  ["pav-vada", "snacks", "पाव वडा", "", 25, null],
];

export function toProducts(stallId: string, rows: Row[]): Product[] {
  return rows.map(([id, categoryId, name, local, price, image, flags], i) => ({
    id,
    stallId,
    categoryId,
    name,
    local,
    price,
    image: image ? `/uploads/${image}` : null,
    available: true,
    sundaySpecial: !!flags?.sunday,
    sort: i + 1,
  }));
}

export const seedProducts: Product[] = [...toProducts("momo", momoRows), ...toProducts("vadapav", vadapavRows)];
