export const PUBLIC_MIN_TONNES = 10;
export const PUBLIC_MAX_TONNES = 1000000;
export const PUBLIC_QUANTITY_MESSAGE = "Enter a quantity from 10 to 1000000 tonnes";

export function publicQuantityError(value: number) {
  if (!Number.isFinite(value) || value < PUBLIC_MIN_TONNES || value > PUBLIC_MAX_TONNES) {
    return PUBLIC_QUANTITY_MESSAGE;
  }
  return null;
}

export function isEnquiryEmail(value: unknown) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}
