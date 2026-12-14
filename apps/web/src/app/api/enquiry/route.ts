import { NextRequest } from "next/server";
import { company } from "@/lib/company";
import { isEnquiryEmail, PUBLIC_MAX_TONNES, PUBLIC_MIN_TONNES } from "@/lib/enquiry";

// Public enquiries are emailed to the company. There is no database behind the public site.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = Record<string, unknown>;

const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 6;
const GLOBAL_WINDOW_MS = 60 * 60 * 1000;
const GLOBAL_MAX = 60;
let everyone: number[] = [];

// Per-visitor limit plus a cap on everything this server instance will send per hour, so rotating
// addresses cannot flood the inbox. The counters live in memory: each server instance keeps its own,
// and a restart clears them.
function tooMany(ip: string) {
  const now = Date.now();
  everyone = everyone.filter((time) => now - time < GLOBAL_WINDOW_MS);
  if (everyone.length >= GLOBAL_MAX) return true;
  const recent = (hits.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  if (recent.length > MAX_HITS) return true;
  everyone.push(now);
  return false;
}

// The host sets these itself. A visitor-supplied X-Forwarded-For is only the last resort.
function clientIp(request: NextRequest) {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-vercel-forwarded-for") ||
    (request.headers.get("x-forwarded-for") || "").split(",").pop() ||
    "unknown"
  ).trim();
}

function isControl(code: number) {
  return code <= 0x1f || code === 0x7f;
}

// One line, no control characters, bounded length. Keeps header-injection and huge payloads out of the email.
function line(value: unknown, max = 200) {
  let out = "";
  let pendingSpace = false;
  for (const char of String(value ?? "")) {
    if (isControl(char.charCodeAt(0))) {
      pendingSpace = true;
      continue;
    }
    if (pendingSpace && out.length > 0) out += " ";
    pendingSpace = false;
    out += char;
  }
  return out.trim().slice(0, max);
}

function block(value: unknown, max = 4000) {
  let out = "";
  for (const char of String(value ?? "")) {
    const code = char.charCodeAt(0);
    if (isControl(code) && code !== 0x09 && code !== 0x0a && code !== 0x0d) continue;
    out += char;
  }
  return out.trim().slice(0, max);
}

function reply(status: number, message: string, extra: Record<string, unknown> = {}) {
  return Response.json({ ok: status < 400, message, ...extra }, { status });
}

function reference() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const code = Array.from(bytes, (byte) => letters[byte % letters.length]).join("");
  return `LE-${new Date().getUTCFullYear()}-${code}`;
}

function rows(pairs: Array<[string, string]>) {
  return pairs
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host")) return reply(403, "Request was rejected.");
    } catch {
      return reply(403, "Request was rejected.");
    }
  }

  if (tooMany(clientIp(request))) return reply(429, "Too many enquiries from this address. Please try again later.");

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return reply(400, "The enquiry could not be read.");
  }
  if (line(body.website)) return reply(200, "Received."); // honeypot: pretend success, send nothing

  const email = line(body.email, 200);
  if (!isEnquiryEmail(email)) return reply(400, "Enter a valid email.");

  let subject: string;
  let text: string;
  let ref: string | undefined;

  if (body.kind === "quote") {
    const companyName = line(body.companyName, 160);
    if (!companyName) return reply(400, "Company is required.");
    const quantity = Number(body.quantityMt);
    if (!Number.isFinite(quantity) || quantity < PUBLIC_MIN_TONNES || quantity > PUBLIC_MAX_TONNES) {
      return reply(400, `Enter a quantity from ${PUBLIC_MIN_TONNES} to ${PUBLIC_MAX_TONNES} tonnes.`);
    }
    const product = line(body.product, 120);
    if (!product) return reply(400, "Select a product.");
    ref = reference();
    subject = `New quote enquiry ${ref} - ${companyName}`;
    text = [
      `Reference: ${ref}`,
      "",
      rows([
        ["Company", companyName],
        ["Email", email],
        ["Phone", line(body.phone, 60)],
        ["Country", line(body.country, 80)],
      ]),
      "",
      rows([
        ["Supply form", line(body.supplyForm, 60)],
        ["Product", product],
        ["Grade", line(body.grade, 120)],
        ["Mesh / size", line(body.meshSize, 80)],
        ["Micron (approx.)", line(body.micronSize, 40)],
        ["Quantity", `${quantity} tonnes`],
        ["Delivery location", line(body.deliveryLocation, 200)],
      ]),
      "",
      "Additional information:",
      block(body.additionalInfo) || "-",
    ].join("\n");
  } else if (body.kind === "contact") {
    const name = line(body.name, 120);
    const message = block(body.message);
    if (!name || !message) return reply(400, "Name and message are required.");
    const type = ["BUYER", "SUPPLIER"].includes(String(body.type)) ? String(body.type).toLowerCase() : "general";
    subject = `New ${type} message - ${name}`;
    text = [
      rows([
        ["Type", type],
        ["Name", name],
        ["Company", line(body.company, 160)],
        ["Email", email],
        ["Phone", line(body.phone, 60)],
        ["Country", line(body.country, 80)],
      ]),
      "",
      "Message:",
      message,
    ].join("\n");
  } else {
    return reply(400, "The enquiry could not be read.");
  }

  const to = process.env.ENQUIRY_TO_EMAIL || company.email;
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[enquiry email - RESEND_API_KEY not set, not sent]\nTo: ${to}\nSubject: ${subject}\n\n${text}\n`);
      return reply(200, "Received.", { reference: ref });
    }
    console.error("Enquiry could not be sent: RESEND_API_KEY is not configured.");
    return reply(503, "Enquiries cannot be sent right now. Please email us directly.");
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Lakshmi Enterprises <onboarding@resend.dev>",
        to: [to],
        reply_to: email,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      console.error("Enquiry email failed", response.status, (await response.text()).slice(0, 300));
      return reply(502, "The enquiry could not be sent. Please try again or email us directly.");
    }
  } catch (error) {
    console.error("Enquiry email error", error);
    return reply(502, "The enquiry could not be sent. Please try again or email us directly.");
  }
  return reply(200, "Received.", { reference: ref });
}
