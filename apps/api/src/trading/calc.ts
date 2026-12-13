import { Decimal } from "@prisma/client/runtime/library";
import { PUBLIC_MAX_TONNES, PUBLIC_MIN_TONNES, PUBLIC_QUANTITY_MESSAGE } from "../../../../packages/shared/enquiry";

export {
  isEnquiryEmail,
  PUBLIC_MAX_TONNES,
  PUBLIC_MIN_TONNES,
  PUBLIC_QUANTITY_MESSAGE,
} from "../../../../packages/shared/enquiry";

export function d(value: Decimal | string | number) {
  return value instanceof Decimal ? value : new Decimal(value);
}

// Buyer totals follow the selling price. Procurement cost and margin are calculated beside that total and are not added into it.
export function quoteTotals(input: {
  procurementPricePerMt: Decimal | string | number;
  sellingPricePerMt: Decimal | string | number;
  quantityMt: Decimal | string | number;
  packagingAmount: Decimal | string | number;
  freightAmount: Decimal | string | number;
  taxRatePercent: Decimal | string | number;
}) {
  const procurementPricePerMt = d(input.procurementPricePerMt);
  const sellingPricePerMt = d(input.sellingPricePerMt);
  const quantityMt = d(input.quantityMt);
  const packagingAmount = d(input.packagingAmount);
  const freightAmount = d(input.freightAmount);
  const taxRatePercent = d(input.taxRatePercent);

  const goods = sellingPricePerMt.mul(quantityMt).toDecimalPlaces(2);
  const sellingSubtotal = goods.add(packagingAmount).add(freightAmount).toDecimalPlaces(2);
  const taxAmount = sellingSubtotal.mul(taxRatePercent).div(100).toDecimalPlaces(2);
  const sellingTotal = sellingSubtotal.add(taxAmount).toDecimalPlaces(2);
  const procurementTotal = procurementPricePerMt.mul(quantityMt).toDecimalPlaces(2);
  const materialMargin = goods.sub(procurementTotal).toDecimalPlaces(2);

  return { goods, sellingSubtotal, taxAmount, sellingTotal, procurementTotal, materialMargin };
}

export function availableMt(onHand: Decimal | string | number, reserved: Decimal | string | number) {
  return d(onHand).sub(d(reserved));
}

export function canReserve(
  onHand: Decimal | string | number,
  reserved: Decimal | string | number,
  quantity: Decimal | string | number,
) {
  const qty = d(quantity);
  return qty.gt(0) && availableMt(onHand, reserved).gte(qty);
}

export type ParsedQuantity = {
  quantityMt: Decimal;
  quantityUnit: "KG" | "MT";
};

// A public enquiry is entered in tonnes. A portal enquiry may be entered in kilograms; those kilograms are stored as tonnes and the original unit is kept.
export function parseRfqQuantity(
  quantityMt: string | number | undefined,
  quantityUnit?: string | null,
): ParsedQuantity {
  const entered = Number(quantityMt);
  const unit = String(quantityUnit || "MT").toUpperCase() === "KG" ? "KG" : "MT";
  if (!Number.isFinite(entered) || entered <= 0) {
    throw new Error("Enter a quantity");
  }
  return {
    quantityMt: unit === "KG" ? d(entered).div(1000) : d(entered),
    quantityUnit: unit,
  };
}

export function assertPublicQuantity(quantity: ParsedQuantity) {
  const outOfRange =
    quantity.quantityUnit !== "MT" ||
    quantity.quantityMt.lt(PUBLIC_MIN_TONNES) ||
    quantity.quantityMt.gt(PUBLIC_MAX_TONNES);
  if (outOfRange) {
    throw new Error(PUBLIC_QUANTITY_MESSAGE);
  }
}

export function formatReference(key: "RFQ" | "QUO" | "SO" | "PO", year: number, value: number) {
  return `LE-${key}-${year}-${String(value).padStart(5, "0")}`;
}

export type MatchWarning = { code: string; message: string };

export function listingMatch(input: {
  sameProduct: boolean;
  approved: boolean;
  onHand: Decimal | string | number;
  reserved: Decimal | string | number;
  quantity: Decimal | string | number;
  listingGrade?: string | null;
  requestedGrade?: string | null;
  listingLocation?: string | null;
  deliveryLocation?: string | null;
}) {
  const blockers: MatchWarning[] = [];
  const warnings: MatchWarning[] = [];
  if (!input.sameProduct) blockers.push({ code: "product", message: "Different product" });
  if (!input.approved) blockers.push({ code: "status", message: "Listing is not approved" });
  if (!canReserve(input.onHand, input.reserved, input.quantity)) {
    blockers.push({ code: "stock", message: "Available stock is below the requested quantity" });
  }
  const wanted = input.requestedGrade?.trim().toLowerCase();
  const offered = input.listingGrade?.trim().toLowerCase();
  if (wanted && offered && !offered.includes(wanted) && !wanted.includes(offered)) {
    warnings.push({ code: "grade", message: "Grade text does not match the request" });
  }
  if (input.deliveryLocation && input.listingLocation) {
    const delivery = input.deliveryLocation.toLowerCase();
    const location = input.listingLocation.toLowerCase();
    if (!delivery.includes(location) && !location.includes(delivery)) {
      warnings.push({ code: "location", message: "Material location differs from the delivery location" });
    }
  }
  return { eligible: blockers.length === 0, blockers, warnings };
}
