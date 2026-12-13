import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import { ORDER_STATUSES, type Product, type Settings, type Stall } from "../shared/types";
import { clearSessionCookie, createToken, rateLimit, requireAdmin, setSessionCookie, verifyPassword } from "./auth";
import { getDb, saveDb, UPLOAD_DIR } from "./db";
import { bool, imagePath, priceOrNull, str, url, ValidationError, phone } from "./validate";

export const adminRouter = Router();

adminRouter.post("/login", rateLimit(8, 15 * 60 * 1000, "Too many login attempts. Please wait 15 minutes."), (req, res) => {
  const { username, password } = (req.body ?? {}) as { username?: unknown; password?: unknown };
  const admin = getDb().admin;
  const ok =
    typeof username === "string" &&
    typeof password === "string" &&
    username.trim() === admin.username &&
    verifyPassword(password, admin.passwordHash);
  if (!ok) return void res.status(401).json({ error: "Wrong username or password." });
  setSessionCookie(req, res, createToken(admin.username));
  res.json({ ok: true, username: admin.username });
});

adminRouter.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

adminRouter.get("/me", requireAdmin, (_req, res) => res.json({ ok: true, username: getDb().admin.username }));

adminRouter.use(requireAdmin);

const handle = (fn: (req: import("express").Request, res: import("express").Response) => void) =>
  (req: import("express").Request, res: import("express").Response) => {
    try {
      fn(req, res);
    } catch (e) {
      if (e instanceof ValidationError) return void res.status(400).json({ error: e.message });
      console.error(e);
      res.status(500).json({ error: "Server error." });
    }
  };

/* ---------- dashboard ---------- */
adminRouter.get("/stats", handle((_req, res) => {
  const { orders, products } = getDb();
  const today = new Date().toDateString();
  const todays = orders.filter((o) => new Date(o.createdAt).toDateString() === today && o.status !== "cancelled");
  res.json({
    newOrders: orders.filter((o) => o.status === "new").length,
    ordersToday: todays.length,
    salesToday: todays.reduce((s, o) => s + o.total, 0),
    totalOrders: orders.length,
    products: products.length,
    hidden: products.filter((p) => !p.available).length,
  });
}));

/* ---------- orders ---------- */
adminRouter.get("/orders", handle((req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status : "";
  const orders = getDb().orders.filter((o) => !status || o.status === status);
  res.json(orders.slice(0, 500));
}));

adminRouter.patch("/orders/:id", handle((req, res) => {
  const order = getDb().orders.find((o) => o.id === req.params.id);
  if (!order) return void res.status(404).json({ error: "Order not found." });
  const status = (req.body ?? {}).status;
  if (!ORDER_STATUSES.includes(status)) throw new ValidationError("Invalid status.");
  order.status = status;
  saveDb();
  res.json(order);
}));

adminRouter.delete("/orders/:id", handle((req, res) => {
  const db = getDb();
  const i = db.orders.findIndex((o) => o.id === req.params.id);
  if (i < 0) return void res.status(404).json({ error: "Order not found." });
  db.orders.splice(i, 1);
  saveDb();
  res.json({ ok: true });
}));

/* ---------- products ---------- */
function readProduct(body: Record<string, unknown>, existing?: Product): Product {
  const db = getDb();
  const stallId = str(body.stallId, "Stall", { max: 40 });
  const stall = db.stalls.find((s) => s.id === stallId);
  if (!stall) throw new ValidationError("Choose a valid stall.");
  const categoryId = str(body.categoryId, "Category", { max: 40 });
  if (!stall.categories.some((c) => c.id === categoryId)) throw new ValidationError("Choose a category that belongs to this stall.");
  const maxSort = db.products.reduce((m, p) => Math.max(m, p.sort), 0);
  return {
    id: existing?.id ?? "",
    stallId,
    categoryId,
    name: str(body.name, "Name", { min: 2, max: 80 }),
    local: str(body.local, "Marathi name", { max: 80, optional: true }),
    price: priceOrNull(body.price),
    image: imagePath(body.image),
    available: bool(body.available, existing?.available ?? true),
    sundaySpecial: bool(body.sundaySpecial, existing?.sundaySpecial ?? false),
    sort: existing?.sort ?? maxSort + 1,
  };
}

adminRouter.get("/products", handle((_req, res) => res.json(getDb().products)));

adminRouter.post("/products", handle((req, res) => {
  const db = getDb();
  const p = readProduct(req.body ?? {});
  const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "item";
  p.id = db.products.some((x) => x.id === slug) ? `${slug}-${crypto.randomBytes(3).toString("hex")}` : slug;
  db.products.push(p);
  saveDb();
  res.status(201).json(p);
}));

adminRouter.put("/products/:id", handle((req, res) => {
  const db = getDb();
  const i = db.products.findIndex((p) => p.id === req.params.id);
  if (i < 0) return void res.status(404).json({ error: "Product not found." });
  db.products[i] = readProduct(req.body ?? {}, db.products[i]);
  saveDb();
  res.json(db.products[i]);
}));

adminRouter.delete("/products/:id", handle((req, res) => {
  const db = getDb();
  const i = db.products.findIndex((p) => p.id === req.params.id);
  if (i < 0) return void res.status(404).json({ error: "Product not found." });
  db.products.splice(i, 1);
  saveDb();
  res.json({ ok: true });
}));

/* ---------- stalls + settings ---------- */
adminRouter.get("/settings", handle((_req, res) => {
  const { settings, stalls } = getDb();
  res.json({ settings, stalls });
}));

adminRouter.put("/settings", handle((req, res) => {
  const db = getDb();
  const b = (req.body ?? {}) as { settings?: Record<string, unknown>; stalls?: Record<string, unknown>[] };
  if (b.settings) {
    const s = b.settings;
    const whatsapp = str(s.whatsapp, "WhatsApp number", { max: 20, optional: true }).replace(/\D/g, "");
    if (whatsapp && (whatsapp.length < 11 || whatsapp.length > 14)) throw new ValidationError("WhatsApp number: digits only, with country code (for India: 91 + 10 digits).");
    const settings: Settings = {
      businessName: str(s.businessName, "Business name", { min: 2, max: 80 }),
      address: str(s.address, "Address", { max: 200 }),
      addressLocal: str(s.addressLocal, "Address (Marathi)", { max: 200, optional: true }),
      phone: s.phone ? phone(s.phone) : "",
      whatsapp,
      hours: str(s.hours, "Opening hours", { max: 120, optional: true }),
      mapsUrl: url(s.mapsUrl, "Directions link"),
      mapQuery: str(s.mapQuery, "Map search text", { min: 3, max: 200 }),
      instagramHandle: str(s.instagramHandle, "Instagram handle", { max: 60 }).replace(/^@/, ""),
      instagramUrl: url(s.instagramUrl, "Instagram link"),
      heroImage: imagePath(s.heroImage),
      aboutImage: imagePath(s.aboutImage),
    };
    db.settings = settings;
  }
  if (b.stalls) {
    if (!Array.isArray(b.stalls) || b.stalls.length !== db.stalls.length) throw new ValidationError("Invalid stalls.");
    const next: Stall[] = b.stalls.map((s) => {
      const old = db.stalls.find((x) => x.id === s.id);
      if (!old) throw new ValidationError("Unknown stall.");
      const cats = Array.isArray(s.categories) ? (s.categories as Record<string, unknown>[]) : [];
      if (cats.length === 0) throw new ValidationError("Each stall needs at least one category.");
      const categories = cats.map((c) => ({
        id: str(c.id, "Category id", { max: 40 }).toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
        title: str(c.title, "Category name", { min: 2, max: 40 }),
        local: str(c.local, "Category name (Marathi)", { max: 40, optional: true }),
      }));
      if (new Set(categories.map((c) => c.id)).size !== categories.length) throw new ValidationError("Category names must be different.");
      for (const p of db.products.filter((p) => p.stallId === old.id))
        if (!categories.some((c) => c.id === p.categoryId)) throw new ValidationError(`Category for "${p.name}" can't be removed – move or delete that product first.`);
      return {
        id: old.id,
        name: str(s.name, "Stall name", { min: 2, max: 80 }),
        tagline: str(s.tagline, "Stall description", { max: 160, optional: true }),
        photo: imagePath(s.photo),
        categories,
      };
    });
    db.stalls = next;
  }
  saveDb();
  res.json({ settings: db.settings, stalls: db.stalls });
}));

/* ---------- Food Gallery ---------- */
adminRouter.get("/gallery", handle((_req, res) => res.json(getDb().gallery ?? [])));

adminRouter.post("/gallery", handle((req, res) => {
  const db = getDb();
  const b = (req.body ?? {}) as Record<string, unknown>;
  const url = imagePath(b.url);
  if (!url) throw new ValidationError("Please choose a photo.");
  db.gallery ??= [];
  if (db.gallery.length >= 60) throw new ValidationError("The gallery is full (60 photos). Delete some first.");
  const item = { id: crypto.randomUUID(), url, caption: str(b.caption, "Caption", { max: 80, optional: true }) };
  db.gallery.push(item);
  saveDb();
  res.status(201).json(item);
}));

adminRouter.put("/gallery/:id", handle((req, res) => {
  const db = getDb();
  const item = (db.gallery ?? []).find((g) => g.id === req.params.id);
  if (!item) return void res.status(404).json({ error: "Photo not found." });
  const b = (req.body ?? {}) as Record<string, unknown>;
  if (b.url !== undefined) {
    const url = imagePath(b.url);
    if (!url) throw new ValidationError("Please choose a photo.");
    item.url = url;
  }
  if (b.caption !== undefined) item.caption = str(b.caption, "Caption", { max: 80, optional: true });
  saveDb();
  res.json(item);
}));

adminRouter.delete("/gallery/:id", handle((req, res) => {
  const db = getDb();
  const list = db.gallery ?? [];
  const i = list.findIndex((g) => g.id === req.params.id);
  if (i < 0) return void res.status(404).json({ error: "Photo not found." });
  list.splice(i, 1);
  saveDb();
  res.json({ ok: true });
}));

/* ---------- image upload (JPEG / PNG / WebP, max 3 MB) ---------- */
adminRouter.post("/upload", handle((req, res) => {
  const dataUrl = (req.body ?? {}).dataUrl;
  const m = typeof dataUrl === "string" ? /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl) : null;
  if (!m) throw new ValidationError("Please choose a JPEG, PNG or WebP image.");
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > 3 * 1024 * 1024) throw new ValidationError("Image is too large (max 3 MB).");
  const isPng = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
  const isWebp = buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP";
  if (!(isPng || isJpg || isWebp)) throw new ValidationError("That file is not a valid image.");
  const ext = isPng ? "png" : isJpg ? "jpg" : "webp";
  const name = `${crypto.randomUUID()}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  res.status(201).json({ url: `/uploads/${name}` });
}));
