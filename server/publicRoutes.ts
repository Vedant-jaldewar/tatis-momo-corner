import { Router } from "express";
import type { Order, OrderLineRecord, PlaceOrderRequest, PlaceOrderResponse, PublicCatalog, Settings } from "../shared/types";
import { rateLimit } from "./auth";
import { getDb, saveDb } from "./db";
import { phone, str, ValidationError } from "./validate";

export const publicRouter = Router();

/** Everything the website needs to draw the menu. */
publicRouter.get("/catalog", (_req, res) => {
  const db = getDb();
  const body: PublicCatalog = {
    gallery: db.gallery ?? [],
    settings: db.settings,
    stalls: db.stalls,
    products: db.products.filter((p) => p.available).sort((a, b) => a.sort - b.sort),
  };
  res.setHeader("Cache-Control", "no-store");
  res.json(body);
});

const rupees = (n: number) => `₹${n}`;

/** Plain-text order message for WhatsApp (WhatsApp turns *text* into bold). */
export function buildWhatsAppMessage(order: Order, settings: Settings): string {
  const out: string[] = [`Hello ${settings.businessName}! I have placed order *${order.number}*.`, ""];
  const byStall = new Map<string, OrderLineRecord[]>();
  for (const l of order.lines) byStall.set(l.stallName, [...(byStall.get(l.stallName) ?? []), l]);
  for (const [stall, lines] of byStall) {
    if (byStall.size > 1) out.push(`*${stall}*`);
    for (const l of lines) {
      out.push(`- ${l.name} x ${l.qty} - ${l.price === null ? "price to be confirmed" : rupees(l.price * l.qty)}`);
    }
    out.push("");
  }
  out.push(order.unpricedItems === 0 ? `*Total: ${rupees(order.total)}*` : `*Total of priced items: ${rupees(order.total)}*`);
  if (order.unpricedItems > 0) out.push(`(${order.unpricedItems} item${order.unpricedItems > 1 ? "s have" : " has"} no listed price - please confirm.)`);
  out.push("", `Name: ${order.customer.name}`, `Phone: ${order.customer.phone}`);
  if (order.customer.note) out.push(`Note: ${order.customer.note}`);
  out.push("", "Pickup from the stall. Thank you!");
  return out.join("\n");
}

export function whatsappUrl(settings: Settings, message: string): string | null {
  const digits = settings.whatsapp.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}

/** Place an order. Prices are always taken from the database, never from the browser. */
publicRouter.post("/orders", rateLimit(12, 10 * 60 * 1000, "Too many orders from this device. Please try again in a few minutes."), (req, res) => {
  try {
    const db = getDb();
    const body = (req.body ?? {}) as Partial<PlaceOrderRequest>;
    const customer = {
      name: str(body.customer?.name, "Name", { min: 2, max: 80 }),
      phone: phone(body.customer?.phone),
      note: str(body.customer?.note, "Note", { max: 300, optional: true }),
    };
    if (!Array.isArray(body.items) || body.items.length === 0) throw new ValidationError("Your order is empty.");
    if (body.items.length > 40) throw new ValidationError("Too many different items in one order.");

    const merged = new Map<string, number>();
    for (const it of body.items) {
      if (!it || typeof it.productId !== "string" || !Number.isInteger(it.qty) || it.qty < 1 || it.qty > 20)
        throw new ValidationError("Each item needs a quantity between 1 and 20.");
      merged.set(it.productId, Math.min((merged.get(it.productId) ?? 0) + it.qty, 20));
    }

    const lines: OrderLineRecord[] = [];
    for (const [productId, qty] of merged) {
      const p = db.products.find((x) => x.id === productId);
      if (!p || !p.available) throw new ValidationError("Sorry, an item in your order is no longer available. Please refresh the menu.");
      const stall = db.stalls.find((s) => s.id === p.stallId);
      lines.push({ productId, name: p.name, stallId: p.stallId, stallName: stall?.name ?? p.stallId, qty, price: p.price });
    }

    db.orderCounter += 1;
    const order: Order = {
      id: `o${Date.now().toString(36)}${db.orderCounter}`,
      number: `TMC-${String(db.orderCounter).padStart(4, "0")}`,
      createdAt: new Date().toISOString(),
      status: "new",
      customer,
      lines,
      total: lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0),
      unpricedItems: lines.reduce((s, l) => s + (l.price === null ? l.qty : 0), 0),
    };
    db.orders.unshift(order);
    saveDb();

    const response: PlaceOrderResponse = { order, whatsappUrl: whatsappUrl(db.settings, buildWhatsAppMessage(order, db.settings)) };
    res.status(201).json(response);
  } catch (e) {
    if (e instanceof ValidationError) return void res.status(400).json({ error: e.message });
    console.error(e);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});
