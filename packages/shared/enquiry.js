const PUBLIC_MIN_TONNES = 10;
const PUBLIC_MAX_TONNES = 1000000;
const PUBLIC_QUANTITY_MESSAGE = "Enter a quantity from 10 to 1000000 tonnes";

function publicQuantityError(value) {
  if (!Number.isFinite(value) || value < PUBLIC_MIN_TONNES || value > PUBLIC_MAX_TONNES) {
    return PUBLIC_QUANTITY_MESSAGE;
  }
  return null;
}

function isEnquiryEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

module.exports = {
  PUBLIC_MIN_TONNES,
  PUBLIC_MAX_TONNES,
  PUBLIC_QUANTITY_MESSAGE,
  publicQuantityError,
  isEnquiryEmail,
};
