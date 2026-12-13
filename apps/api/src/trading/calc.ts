import { Decimal } from "@prisma/client/runtime/library";

export function d(value: Decimal | string | number) {
  return value instanceof Decimal ? value : new Decimal(value);
}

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

export function canReserve(onHand: Decimal | string | number, reserved: Decimal | string | number, quantity: Decimal | string | number) {
  const qty = d(quantity);
  return qty.gt(0) && availableMt(onHand, reserved).gte(qty);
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
