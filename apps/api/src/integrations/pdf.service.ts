import { createRequire } from "node:module";
import { Injectable } from "@nestjs/common";

const load = createRequire(__filename);

type QuotePdf = {
  reference: string;
  issuedOn: string;
  validUntil: string | null;
  sellerName: string;
  buyerName: string;
  buyerEmail: string;
  productName: string;
  quantityMt: string;
  currency: string;
  unitPrice: string;
  goodsAmount: string;
  packagingAmount: string;
  freightAmount: string;
  taxRate: string;
  taxAmount: string;
  total: string;
  incoterm: string | null;
  loadingPort: string | null;
  destinationPort: string | null;
  commercialTerms: string | null;
  deliveryTerms: string | null;
  specificationLines: string[];
  demonstration: boolean;
};

@Injectable()
export class PdfService {
  quotation(input: QuotePdf) {
    return this.render((doc) => {
      doc.rect(0, 0, doc.page.width, 92).fill("#142B43");
      doc.fillColor("#B99A62").fontSize(10).text("LAKSHMI ENTERPRISES", 48, 28);
      doc.fillColor("#FFFFFF").fontSize(20).text("Quotation", 48, 48);
      doc.fillColor("#252B31");
      doc.moveDown(3);
      this.row(doc, "Reference", input.reference);
      this.row(doc, "Date", input.issuedOn);
      this.row(doc, "Valid until", input.validUntil || "Not stated");
      this.row(doc, "Prepared for", `${input.buyerName} · ${input.buyerEmail}`);
      doc.moveDown(0.6);
      doc.fontSize(12).fillColor("#142B43").text(input.productName);
      doc.moveDown(0.4);
      doc.fontSize(10).fillColor("#252B31");
      this.row(doc, "Quantity", `${input.quantityMt} MT`);
      this.row(doc, "Price per MT", `${input.currency} ${input.unitPrice}`);
      this.row(doc, "Material amount", `${input.currency} ${input.goodsAmount}`);
      this.row(doc, "Packaging", `${input.currency} ${input.packagingAmount}`);
      this.row(doc, "Transportation", `${input.currency} ${input.freightAmount}`);
      this.row(doc, `Tax (${input.taxRate}%)`, `${input.currency} ${input.taxAmount}`);
      doc.moveDown(0.3);
      doc.fontSize(12).text(`Total  ${input.currency} ${input.total}`);
      doc.moveDown(0.6);
      doc.fontSize(10);
      this.row(doc, "Incoterm", input.incoterm || "To be confirmed");
      this.row(doc, "Loading", input.loadingPort || "To be confirmed");
      this.row(doc, "Destination", input.destinationPort || "To be confirmed");
      if (input.specificationLines.length) {
        doc.moveDown(0.4);
        doc.fillColor("#142B43").text("Batch notes recorded with this quotation");
        doc.fillColor("#252B31");
        input.specificationLines.forEach((line) => doc.text(`• ${line}`));
      }
      if (input.commercialTerms) {
        doc.moveDown(0.5);
        doc.fillColor("#142B43").text("Commercial terms");
        doc.fillColor("#252B31").text(input.commercialTerms);
      }
      if (input.deliveryTerms) {
        doc.moveDown(0.4);
        doc.fillColor("#142B43").text("Delivery terms");
        doc.fillColor("#252B31").text(input.deliveryTerms);
      }
      doc.moveDown(0.8);
      doc
        .fillColor("#777F87")
        .fontSize(9)
        .text(
          input.demonstration
            ? "This quotation uses labelled demonstration data and is not a commercial offer from live stock."
            : "Specification values apply only to the batch identified for this quotation. This document does not certify a grade beyond the figures recorded above.",
        );
      doc.text(`Issued by ${input.sellerName}. Subject to the enquiry and quotation terms published on the website.`);
    });
  }

  invoice(input: {
    reference: string;
    orderReference: string;
    buyerName: string;
    productName: string;
    quantityMt: string;
    currency: string;
    total: string;
    incoterm: string | null;
  }) {
    return this.render((doc) => {
      doc.rect(0, 0, doc.page.width, 92).fill("#142B43");
      doc.fillColor("#B99A62").fontSize(10).text("LAKSHMI ENTERPRISES", 48, 28);
      doc.fillColor("#FFFFFF").fontSize(20).text("Commercial invoice draft", 48, 48);
      doc.fillColor("#252B31").moveDown(3);
      this.row(doc, "Document", input.reference);
      this.row(doc, "Sales order", input.orderReference);
      this.row(doc, "Buyer", input.buyerName);
      this.row(doc, "Material", input.productName);
      this.row(doc, "Quantity", `${input.quantityMt} MT`);
      this.row(doc, "Incoterm", input.incoterm || "To be confirmed");
      doc.moveDown(0.4);
      doc.fontSize(12).text(`Amount  ${input.currency} ${input.total}`);
      doc.moveDown(0.8);
      doc
        .fontSize(9)
        .fillColor("#777F87")
        .text(
          "Generated from the confirmed order for the buyer to download. Tax treatment, banking details and any regulatory certificate must be confirmed by the business before this draft is issued externally. The platform does not create certificates of origin or analysis.",
        );
    });
  }

  private row(doc: PDFKit.PDFDocument, label: string, value: string) {
    doc.fontSize(10).fillColor("#777F87").text(label, { continued: true }).fillColor("#252B31").text(`    ${value}`);
  }

  private render(draw: (doc: PDFKit.PDFDocument) => void) {
    return new Promise<Buffer>((resolve, reject) => {
      const doc = new (loadPdfDocument())({ size: "A4", margin: 48 });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
      draw(doc);
      doc.end();
    });
  }
}

function loadPdfDocument(): typeof import("pdfkit") {
  const loaded = load("pdfkit") as typeof import("pdfkit") & { default?: typeof import("pdfkit") };
  return loaded.default ?? loaded;
}
