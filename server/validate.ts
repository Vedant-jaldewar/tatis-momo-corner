/** Small hand-written validators – they throw ValidationError with a message the user can read. */
export class ValidationError extends Error {}

export function str(value: unknown, field: string, opts: { min?: number; max: number; optional?: boolean }): string {
  if (value === undefined || value === null || value === "") {
    if (opts.optional) return "";
    throw new ValidationError(`${field} is required.`);
  }
  if (typeof value !== "string") throw new ValidationError(`${field} must be text.`);
  const v = value.trim();
  if (opts.min && v.length < opts.min) throw new ValidationError(`${field} is too short.`);
  if (v.length > opts.max) throw new ValidationError(`${field} is too long (max ${opts.max} characters).`);
  return v;
}

export function priceOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100000) throw new ValidationError("Price must be a number between 0 and 100000, or empty.");
  return Math.round(n * 100) / 100;
}

export function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

/** Accepts only images that live in our own uploads folder. */
export function imagePath(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || !/^\/uploads\/[A-Za-z0-9._-]+$/.test(value)) throw new ValidationError("Invalid image.");
  return value;
}

export function phone(value: unknown): string {
  const v = str(value, "Phone number", { max: 20 });
  const digits = v.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13 || !/^[+\d\s()-]+$/.test(v)) throw new ValidationError("Please enter a valid phone number.");
  return v;
}

export function url(value: unknown, field: string): string {
  const v = str(value, field, { max: 300 });
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
  } catch {
    throw new ValidationError(`${field} must be a full web address starting with https://`);
  }
  return v;
}
