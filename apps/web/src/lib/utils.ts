import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function money(value: string | number | null | undefined, currency = "INR") {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value);
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function tonnes(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value);
  return `${amount.toLocaleString("en-IN", { maximumFractionDigits: 3 })} MT`;
}

export function quantityLabel(metricTonnes: string | number | null | undefined, unit?: string | null) {
  if (unit === "KG" && metricTonnes !== null && metricTonnes !== undefined && metricTonnes !== "") {
    const kilograms = Number(metricTonnes) * 1000;
    if (Number.isFinite(kilograms)) return `${kilograms.toLocaleString("en-IN", { maximumFractionDigits: 3 })} KG`;
  }
  return tonnes(metricTonnes);
}

export function titleCase(value: string) {
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
