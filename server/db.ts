import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Order, Product, Settings, Stall, GalleryImage } from "../shared/types";
import { seedProducts, seedSettings, seedStalls, toProducts, vadapavCategories, vadapavRows } from "./seed";

const here = path.dirname(fileURLToPath(import.meta.url));

export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), "data"));
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const DB_FILE = path.join(DATA_DIR, "db.json");

export interface Database {
  settings: Settings;
  stalls: Stall[];
  products: Product[];
  /** Food Gallery photographs added by the owner in Admin. */
  gallery?: GalleryImage[];
  orders: Order[];
  orderCounter: number;
  admin: { username: string; passwordHash: string };
  sessionSecret: string;
  /** Names of one-time data updates that have already been applied. */
  migrations?: string[];
}

let db: Database | null = null;

function ensureDirs() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/** Copy the bundled starter photos into data/uploads (never overwrites existing files). */
function copySeedImages() {
  const src = path.join(here, "seed-images");
  if (!fs.existsSync(src)) return;
  for (const f of fs.readdirSync(src)) {
    const dest = path.join(UPLOAD_DIR, f);
    if (!fs.existsSync(dest)) fs.copyFileSync(path.join(src, f), dest);
  }
}


const M_NOV7 = "2026-11-07-menu-update";
const M_NOV18 = "2026-11-18-marathi-vadapav";
const M_NOV19 = "2026-11-18-vadapav-name-photos";
const M_NOV20 = "2026-11-20-final-prices-photos";

/** One-time updates for databases created by an earlier version. Never runs twice, so later Admin edits are kept. */
function migrate(d: Database): boolean {
  d.migrations ??= [];
  if (d.migrations.includes(M_NOV7)) return false;
  // 1. products the stall does not sell
  const gone = new Set(["cold-coffee", "cheese-ball", "harabhara-kabab"]);
  d.products = d.products.filter((p) => !gone.has(p.id));
  // 2. new momo prices
  const prices: Record<string, number> = { "steam-veg-momos": 69, "steam-paneer-momos": 89, "fry-veg-momos": 89, "fry-paneer-momos": 99 };
  for (const p of d.products) if (p.id in prices) p.price = prices[p.id];
  // 3. Vadapav stall: categories, photo, full menu
  const vada = d.stalls.find((s) => s.id === "vadapav");
  if (vada) {
    for (const c of vadapavCategories) if (!vada.categories.some((x) => x.id === c.id)) vada.categories.push(c);
    if (!vada.photo) vada.photo = "/uploads/bhaucha-vadapav.jpg";
  }
  const momo = d.stalls.find((s) => s.id === "momo");
  if (momo && (!momo.photo || momo.photo === "/uploads/stall.jpg")) momo.photo = "/uploads/card-momos.jpg";
  d.products = d.products.filter((p) => !(p.id === "bhaucha-vadapav" && p.price === null));
  const have = new Set(d.products.map((p) => p.id));
  const sort = Math.max(0, ...d.products.filter((p) => p.stallId === "vadapav").map((p) => p.sort));
  toProducts("vadapav", vadapavRows).forEach((p, i) => {
    if (!have.has(p.id)) d.products.push({ ...p, sort: sort + i + 1 });
  });
  d.migrations.push(M_NOV7);
  return true;
}

/** Marathi brand name + Marathi Vadapav menu (4 items). Runs once on older databases. */
function migrateMarathi(d: Database): boolean {
  d.migrations ??= [];
  if (d.migrations.includes(M_NOV18)) return false;
  const vada = d.stalls.find((s) => s.id === "vadapav");
  const seedVada = seedStalls.find((s) => s.id === "vadapav");
  if (vada && seedVada) {
    vada.name = seedVada.name;
    vada.tagline = seedVada.tagline;
    vada.categories = seedVada.categories.map((c) => ({ ...c }));
    if (!vada.photo || vada.photo === "/uploads/bhaucha-vadapav.jpg") vada.photo = seedVada.photo;
  }
  const momo = d.stalls.find((s) => s.id === "momo");
  if (momo && (!momo.photo || momo.photo === "/uploads/card-momos.jpg")) momo.photo = "/uploads/card-momos-v2.jpg";
  const rows = toProducts("vadapav", vadapavRows);
  const keep = new Set(rows.map((r) => r.id));
  d.products = d.products.filter((p) => p.stallId !== "vadapav" || keep.has(p.id));
  for (const r of rows) {
    const cur = d.products.find((p) => p.id === r.id);
    if (cur) Object.assign(cur, { name: r.name, local: r.local, price: r.price, categoryId: r.categoryId, sort: r.sort });
    else d.products.push(r);
  }
  d.migrations.push(M_NOV18);
  return true;
}

/** Stall name without "लास्ट" and no cartoon pictures on Vadapav items. Runs once. */
function migrateNamePhotos(d: Database): boolean {
  d.migrations ??= [];
  if (d.migrations.includes(M_NOV19)) return false;
  const vada = d.stalls.find((s) => s.id === "vadapav");
  if (vada && (vada.name === "लास्ट भाऊचा वडापाव" || vada.name === "Bhaucha Vadapav")) vada.name = "भाऊचा वडापाव";
  const drawn = new Set(["double-vadapav", "bread-pakoda", "pav-vada", "single-vadapav", "bisleri-bottle"].map((n) => `/uploads/${n}.jpg`));
  for (const p of d.products) {
    if (p.stallId !== "vadapav" || !p.image || !drawn.has(p.image)) continue;
    p.image = p.id === "single-vadapav" ? "/uploads/bhaucha-vadapav.jpg" : null;
  }
  d.migrations.push(M_NOV19);
  return true;
}

/** Final price list + the two Vadapav photos. Updates by id (no duplicates), keeps categories. Runs once. */
function migrateFinal(d: Database): boolean {
  d.migrations ??= [];
  if (d.migrations.includes(M_NOV20)) return false;
  const upd: Record<string, { name?: string; price: number }> = {
    "steam-veg-momos": { name: "Veg Steam Momos", price: 59 },
    "steam-paneer-momos": { price: 79 },
    "fry-veg-momos": { name: "Veg Fry Momos", price: 79 },
    "kurkure-veg-momos": { name: "Veg Kurkure Momos", price: 129 },
    "plain-french-fries": { price: 59 },
    "masala-french-fries": { price: 70 },
    "peri-peri-french-fries": { price: 89 },
    "mayo-french-fries": { price: 89 },
    "cheese-french-fries": { price: 89 },
    "veg-sandwich": { price: 40 },
  };
  for (const p of d.products) {
    const u = upd[p.id];
    if (u) {
      p.price = u.price;
      if (u.name) p.name = u.name;
    }
    if (p.id === "double-vadapav" && !p.image) p.image = "/uploads/vadapav-plate.jpg";
    if (p.id === "bread-pakoda" && !p.image) p.image = "/uploads/bread-pakoda.jpg";
  }
  d.gallery ??= [];
  d.migrations.push(M_NOV20);
  return true;
}

/** Returns the database, loading (or creating from seed.ts) on first use. */
export function getDb(): Database {
  if (db) return db;
  ensureDirs();
  copySeedImages();
  if (fs.existsSync(DB_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as Database;
      {
        const a = migrate(db);
        const b = migrateMarathi(db);
        const c = migrateNamePhotos(db);
        const e = migrateFinal(db);
        if (a || b || c || e) saveDb();
      }
      return db;
    } catch (e) {
      const backup = `${DB_FILE}.corrupt-${Date.now()}`;
      fs.copyFileSync(DB_FILE, backup);
      throw new Error(`data/db.json could not be read (${(e as Error).message}). A copy was saved as ${backup}.`);
    }
  }
  db = {
    settings: seedSettings,
    stalls: seedStalls,
    products: seedProducts,
    orders: [],
    orderCounter: 0,
    admin: { username: "admin", passwordHash: "" },
    sessionSecret: "",
    migrations: [M_NOV7, M_NOV18, M_NOV19, M_NOV20],
  };
  return db;
}

/** Write to disk safely: temp file first, then rename, so a crash cannot corrupt db.json. */
export function saveDb() {
  const data = getDb();
  ensureDirs();
  if (fs.existsSync(DB_FILE)) fs.copyFileSync(DB_FILE, `${DB_FILE}.bak`);
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, DB_FILE);
}
