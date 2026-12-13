/* Types shared by the website (src/) and the server (server/). */

export interface Category {
  id: string;
  title: string;
  /** Marathi / Hindi title shown beside the English one. */
  local: string;
}

export interface Stall {
  id: string;
  name: string;
  tagline: string;
  /** URL of the stall photograph (/uploads/...), or null if none has been added yet. */
  photo: string | null;
  categories: Category[];
}

export interface Product {
  id: string;
  stallId: string;
  categoryId: string;
  name: string;
  local: string;
  /** Price in rupees. null = no price set (shown as "price to be confirmed"). */
  price: number | null;
  /** URL of the dish photo (/uploads/...), or null for the branded placeholder. */
  image: string | null;
  available: boolean;
  sundaySpecial: boolean;
  sort: number;
}

export interface Settings {
  businessName: string;
  address: string;
  addressLocal: string;
  /** Shown on the Call Now button. */
  phone: string;
  /** Digits only with country code, e.g. 917350620720. Used for WhatsApp ordering. */
  whatsapp: string;
  hours: string;
  /** Opened by GET DIRECTIONS. */
  mapsUrl: string;
  /** Text used for the embedded Google map. */
  mapQuery: string;
  instagramHandle: string;
  instagramUrl: string;
  /** Homepage hero picture (e.g. the brand-ambassador photo). null = built-in food collage. */
  heroImage?: string | null;
  /** Picture beside the "About Tati's" text. null = built-in photo. */
  aboutImage?: string | null;
}

export interface GalleryImage {
  id: string;
  /** /uploads/... URL of the photograph. */
  url: string;
  /** Optional short caption shown on hover. */
  caption: string;
}

export interface PublicCatalog {
  gallery: GalleryImage[];
  settings: Settings;
  stalls: Stall[];
  products: Product[];
}

export type OrderStatus = "new" | "preparing" | "ready" | "completed" | "cancelled";
export const ORDER_STATUSES: OrderStatus[] = ["new", "preparing", "ready", "completed", "cancelled"];

export interface OrderLineRecord {
  productId: string;
  name: string;
  stallId: string;
  stallName: string;
  qty: number;
  /** Unit price at the time of ordering (null = no price set). */
  price: number | null;
}

export interface Order {
  id: string;
  /** Human-friendly number such as TMC-0007. */
  number: string;
  createdAt: string;
  status: OrderStatus;
  customer: { name: string; phone: string; note: string };
  lines: OrderLineRecord[];
  /** Sum of the priced items. */
  total: number;
  /** Number of selected units without a price (total is not final if > 0). */
  unpricedItems: number;
}

export interface PlaceOrderRequest {
  customer: { name: string; phone: string; note?: string };
  items: { productId: string; qty: number }[];
}

export interface PlaceOrderResponse {
  order: Order;
  /** wa.me link with the order message, or null if no WhatsApp number is configured. */
  whatsappUrl: string | null;
}
