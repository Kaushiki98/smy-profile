import { ADMIN_ONLY_QUOTE_FIELDS } from "../common/constants";

export function redactQuotation<T extends Record<string, unknown>>(quotation: T, audience: "admin" | "buyer") {
  if (audience === "admin") return quotation;
  const copy = { ...quotation };
  for (const field of ADMIN_ONLY_QUOTE_FIELDS) delete copy[field];
  return copy;
}

export function stripSecrets<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => stripSecrets(item)) as T;
  if (!value || typeof value !== "object") return value;
  if (value instanceof Date) return value;
  const decimal = value as {
    constructor?: { name?: string };
    toFixed?: unknown;
    s?: unknown;
    e?: unknown;
    d?: unknown;
  };
  if (typeof decimal.toFixed === "function" && "s" in decimal && "e" in decimal && "d" in decimal) return value;
  const source = value as Record<string, unknown>;
  const blocked = new Set(["passwordHash", "mfaSecret", "refreshTokenHash", "tokenHash", "guestUploadTokenHash"]);
  const output: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(source)) {
    if (blocked.has(key)) continue;
    output[key] = stripSecrets(entry);
  }
  return output as T;
}
