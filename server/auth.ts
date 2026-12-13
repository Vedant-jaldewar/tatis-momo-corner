import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { getDb, saveDb } from "./db";

const COOKIE = "tmc_admin";
const SESSION_MS = 1000 * 60 * 60 * 24 * 7;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const check = crypto.scryptSync(password, salt, 64);
  const known = Buffer.from(hash, "hex");
  return known.length === check.length && crypto.timingSafeEqual(known, check);
}

/**
 * Makes sure an admin account and session secret exist.
 * - ADMIN_PASSWORD in .env always wins (change it there + restart to change the password).
 * - Without it, a random password is created once and printed in the console.
 */
export function initAuth() {
  const db = getDb();
  let changed = false;
  if (!db.sessionSecret) {
    db.sessionSecret = crypto.randomBytes(32).toString("hex");
    changed = true;
  }
  const envUser = process.env.ADMIN_USERNAME?.trim();
  const envPass = process.env.ADMIN_PASSWORD;
  if (envUser && db.admin.username !== envUser) {
    db.admin.username = envUser;
    changed = true;
  }
  if (envPass) {
    if (envPass.length < 8) throw new Error("ADMIN_PASSWORD in .env must be at least 8 characters.");
    if (!db.admin.passwordHash || !verifyPassword(envPass, db.admin.passwordHash)) {
      db.admin.passwordHash = hashPassword(envPass);
      changed = true;
    }
  } else if (!db.admin.passwordHash) {
    const generated = crypto.randomBytes(9).toString("base64url");
    db.admin.passwordHash = hashPassword(generated);
    changed = true;
    console.log("\n==================================================");
    console.log(" ADMIN LOGIN CREATED (shown only once)");
    console.log(`   Username: ${db.admin.username}`);
    console.log(`   Password: ${generated}`);
    console.log(" Set ADMIN_PASSWORD in the .env file to choose your own.");
    console.log("==================================================\n");
  }
  if (changed) saveDb();
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getDb().sessionSecret).update(payload).digest("base64url");
}

export function createToken(username: string): string {
  const payload = Buffer.from(JSON.stringify({ u: username, exp: Date.now() + SESSION_MS })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function readToken(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const { u, exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof u === "string" && typeof exp === "number" && exp > Date.now() ? u : null;
  } catch {
    return null;
  }
}

function cookieFrom(req: Request): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === COOKIE) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

export function setSessionCookie(req: Request, res: Response, token: string) {
  const secure = req.secure || req.headers["x-forwarded-proto"] === "https";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_MS / 1000}${secure ? "; Secure" : ""}`,
  );
}

export function clearSessionCookie(res: Response) {
  res.setHeader("Set-Cookie", `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`);
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = readToken(cookieFrom(req));
  if (!user) return void res.status(401).json({ error: "Please log in." });
  (req as Request & { admin?: string }).admin = user;
  next();
}

export function isAdmin(req: Request): boolean {
  return readToken(cookieFrom(req)) !== null;
}

/** Very small in-memory rate limiter (per IP). */
export function rateLimit(max: number, windowMs: number, message: string) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) return void res.status(429).json({ error: message });
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
