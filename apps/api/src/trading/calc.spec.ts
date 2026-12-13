import {
  assertPublicQuantity,
  canReserve,
  formatReference,
  isEnquiryEmail,
  listingMatch,
  parseRfqQuantity,
  quoteTotals,
} from "./calc";
import { redactQuotation } from "./redact";

describe("commercial calculations", () => {
  it("prices a quotation without mixing margin into the buyer total", () => {
    const totals = quoteTotals({
      procurementPricePerMt: "1000",
      sellingPricePerMt: "1250",
      quantityMt: "100",
      packagingAmount: "5000",
      freightAmount: "20000",
      taxRatePercent: "5",
    });
    expect(totals.goods.toFixed(2)).toBe("125000.00");
    expect(totals.sellingSubtotal.toFixed(2)).toBe("150000.00");
    expect(totals.taxAmount.toFixed(2)).toBe("7500.00");
    expect(totals.sellingTotal.toFixed(2)).toBe("157500.00");
    expect(totals.procurementTotal.toFixed(2)).toBe("100000.00");
    expect(totals.materialMargin.toFixed(2)).toBe("25000.00");
  });

  it("refuses a reservation that exceeds available stock", () => {
    expect(canReserve("100", "40", "60")).toBe(true);
    expect(canReserve("100", "40", "60.001")).toBe(false);
    expect(canReserve("10", "0", "0")).toBe(false);
  });

  it("formats trading references", () => {
    expect(formatReference("RFQ", 2026, 1)).toBe("LE-RFQ-2026-00001");
  });

  it("matches listings on product, approval and stock, and warns on grade", () => {
    const result = listingMatch({
      sameProduct: true,
      approved: true,
      onHand: "200",
      reserved: "50",
      quantity: "100",
      listingGrade: "milky",
      requestedGrade: "glossy",
    });
    expect(result.eligible).toBe(true);
    expect(result.warnings.map((item) => item.code)).toContain("grade");
  });

  it("hides procurement and margin from buyer quotations", () => {
    const buyer = redactQuotation(
      {
        reference: "LE-QUO-2026-00001",
        sellingTotal: "157500.00",
        procurementPricePerMt: "1000.00",
        procurementTotal: "100000.00",
        materialMargin: "25000.00",
        offerId: "secret",
      },
      "buyer",
    );
    expect(buyer.sellingTotal).toBe("157500.00");
    expect(buyer).not.toHaveProperty("procurementPricePerMt");
    expect(buyer).not.toHaveProperty("materialMargin");
    expect(buyer).not.toHaveProperty("offerId");
  });
});

describe("public enquiry quantity", () => {
  it("accepts 10 to 1000000 tonnes", () => {
    expect(() => assertPublicQuantity(parseRfqQuantity("10", "MT"))).not.toThrow();
    expect(() => assertPublicQuantity(parseRfqQuantity(1_000_000, "MT"))).not.toThrow();
    expect(parseRfqQuantity("25", "mt").quantityUnit).toBe("MT");
    expect(parseRfqQuantity("25").quantityMt.toFixed(3)).toBe("25.000");
  });

  it("rejects quantities outside the public range, kilograms, and blank values", () => {
    expect(() => assertPublicQuantity(parseRfqQuantity("9.999", "MT"))).toThrow(
      "Enter a quantity from 10 to 1000000 tonnes",
    );
    expect(() => assertPublicQuantity(parseRfqQuantity("1000000.001", "MT"))).toThrow(
      "Enter a quantity from 10 to 1000000 tonnes",
    );
    expect(() => assertPublicQuantity(parseRfqQuantity("10000", "KG"))).toThrow(
      "Enter a quantity from 10 to 1000000 tonnes",
    );
    expect(() => parseRfqQuantity("0", "MT")).toThrow("Enter a quantity");
    expect(() => parseRfqQuantity("", "MT")).toThrow("Enter a quantity");
    expect(() => parseRfqQuantity(undefined, "MT")).toThrow("Enter a quantity");
  });

  it("keeps kilograms for portal enquiries and converts them to tonnes", () => {
    const parsed = parseRfqQuantity("500", "KG");
    expect(parsed.quantityUnit).toBe("KG");
    expect(parsed.quantityMt.toFixed(3)).toBe("0.500");
  });
});

describe("enquiry email", () => {
  it("accepts a normal address and rejects a blank or incomplete one", () => {
    expect(isEnquiryEmail("buyer@example.com")).toBe(true);
    expect(isEnquiryEmail("  buyer@example.com ")).toBe(true);
    expect(isEnquiryEmail("not-an-email")).toBe(false);
    expect(isEnquiryEmail("")).toBe(false);
  });
});
