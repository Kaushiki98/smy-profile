import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiTags } from "@nestjs/swagger";
import { FreightMode, ShipmentStatus } from "@prisma/client";
import { memoryStorage } from "multer";
import { CurrentUser, Permissions, Public } from "../common/decorators";
import { AuthUser } from "../common/auth-user";
import { PdfService } from "../integrations/pdf.service";
import { DocumentsService } from "../platform/documents.service";
import { CommerceService, RfqInput } from "./commerce.service";
import { FulfilmentService } from "./fulfilment.service";

const upload = { storage: memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } };

@ApiTags("trading")
@Controller()
export class TradingController {
  constructor(
    private readonly commerce: CommerceService,
    private readonly fulfilment: FulfilmentService,
    private readonly documents: DocumentsService,
    private readonly pdf: PdfService,
  ) {}

  @Public()
  @Post("rfqs")
  createPublic(@Body() body: RfqInput) {
    return this.commerce.createRfq(body, null, "PUBLIC");
  }

  @Public()
  @Post("rfqs/:id/documents")
  @UseInterceptors(FileInterceptor("file", upload))
  async publicDocument(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { guestToken?: string },
  ) {
    const rfq = await this.commerce.assertGuestOrOwner(id, null, body.guestToken);
    return this.documents.save({
      actor: null,
      file,
      category: "SPECIFICATION_UPLOAD",
      visibility: "ADMIN",
      relatedType: "RFQ",
      relatedId: id,
      buyerCompanyId: rfq.buyerCompanyId,
    });
  }

  @Permissions("buyer.portal")
  @Get("buyer/rfqs")
  buyerRfqs(@CurrentUser() user: AuthUser) {
    return this.commerce.buyerRfqs(user);
  }

  @Permissions("buyer.portal")
  @Post("buyer/rfqs")
  createBuyer(@CurrentUser() user: AuthUser, @Body() body: RfqInput) {
    return this.commerce.createRfq(
      {
        ...body,
        contactName: body.contactName || user.fullName,
        email: body.email || user.email,
        companyName: body.companyName,
      },
      user,
      "PORTAL",
    );
  }

  @Permissions("buyer.portal")
  @Get("buyer/rfqs/:id")
  buyerRfq(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.commerce.buyerRfq(user, id);
  }

  @Permissions("buyer.portal")
  @Patch("buyer/rfqs/:id")
  updateRfq(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: RfqInput) {
    return this.commerce.updateDraft(user, id, body);
  }

  @Permissions("buyer.portal")
  @Post("buyer/rfqs/:id/submit")
  submitRfq(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.commerce.submitDraft(user, id);
  }

  @Permissions("buyer.portal")
  @Post("buyer/rfqs/:id/cancel")
  cancelRfq(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.commerce.cancel(user, id);
  }

  @Permissions("buyer.portal")
  @Post("buyer/rfqs/:id/documents")
  @UseInterceptors(FileInterceptor("file", upload))
  async buyerDocument(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const rfq = await this.commerce.assertGuestOrOwner(id, user);
    return this.documents.save({
      actor: user,
      file,
      category: "SPECIFICATION_UPLOAD",
      visibility: "BUYER",
      relatedType: "RFQ",
      relatedId: id,
      buyerCompanyId: rfq.buyerCompanyId,
      ownerCompanyId: user.companyId,
    });
  }

  @Permissions("rfqs.read")
  @Get("admin/rfqs")
  adminRfqs(@Query("status") status?: string) {
    return this.commerce.adminRfqs(status);
  }

  @Permissions("rfqs.read")
  @Get("admin/rfqs/:id")
  adminRfq(@Param("id") id: string) {
    return this.commerce.adminRfq(id);
  }

  @Permissions("rfqs.read")
  @Get("admin/rfqs/:id/matches")
  matches(@Param("id") id: string) {
    return this.commerce.matches(id);
  }

  @Permissions("rfqs.assign")
  @Post("admin/rfqs/:id/assign")
  assign(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body() body: { supplierCompanyIds: string[]; message?: string },
  ) {
    return this.commerce.assign(user, id, body.supplierCompanyIds || [], body.message);
  }

  @Permissions("supplier.portal")
  @Get("supplier/assignments")
  assignments(@CurrentUser() user: AuthUser) {
    return this.commerce.supplierAssignments(user);
  }

  @Permissions("supplier.portal")
  @Get("supplier/assignments/:id")
  assignment(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.commerce.supplierAssignment(user, id);
  }

  @Permissions("supplier.portal")
  @Post("supplier/assignments/:id/decline")
  decline(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.commerce.declineAssignment(user, id);
  }

  @Permissions("supplier.portal")
  @Post("supplier/assignments/:id/offer")
  offer(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body()
    body: {
      listingId?: string;
      pricePerMt: string;
      currency: string;
      quantityMt: string;
      packaging?: string;
      loadingPort?: string;
      leadTimeDays?: number;
      validUntil?: string;
      notes?: string;
    },
  ) {
    return this.commerce.submitOffer(user, id, body);
  }

  @Permissions("offers.read")
  @Get("admin/offers")
  adminOffers(@Query("rfqId") rfqId?: string) {
    return this.commerce.offers(null, rfqId);
  }

  @Permissions("supplier.portal")
  @Get("supplier/offers")
  supplierOffers(@CurrentUser() user: AuthUser) {
    return this.commerce.offers(user);
  }

  @Permissions("quotations.manage")
  @Post("admin/quotations")
  createQuote(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      offerId: string;
      sellingPricePerMt: string;
      procurementPricePerMt?: string;
      packagingAmount?: string;
      freightAmount?: string;
      taxRate?: string;
      quantityMt?: string;
      currency?: string;
      incoterm?: string;
      loadingPort?: string;
      destinationPort?: string;
      commercialTerms?: string;
      deliveryTerms?: string;
      validUntil?: string;
      revisionOfId?: string;
    },
  ) {
    return this.commerce.createQuotation(user, body);
  }

  @Permissions("quotations.manage")
  @Patch("admin/quotations/:id")
  updateQuote(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: Record<string, unknown>) {
    return this.commerce.updateQuotation(user, id, body);
  }

  @Permissions("quotations.manage")
  @Post("admin/quotations/:id/send")
  sendQuote(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.commerce.sendQuotation(user, id);
  }

  @Permissions("quotations.manage")
  @Get("admin/quotations")
  adminQuotes() {
    return this.commerce.listQuotations();
  }

  @Permissions("rfqs.assign")
  @Get("admin/assignments")
  adminAssignments() {
    return this.commerce.allAssignments();
  }

  @Permissions("buyer.portal")
  @Get("buyer/quotations")
  buyerQuotes(@CurrentUser() user: AuthUser) {
    return this.commerce.buyerQuotations(user);
  }

  @Permissions("buyer.portal")
  @Get("buyer/quotations/:id")
  buyerQuote(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.commerce.quotationFor(user, id, "buyer");
  }

  @Permissions("quotations.manage")
  @Get("admin/quotations/:id")
  adminQuote(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.commerce.quotationFor(user, id, "admin");
  }

  @Permissions("buyer.portal")
  @Get("buyer/quotations/:id/pdf")
  buyerPdf(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.sendPdf(user, id, "buyer");
  }

  @Permissions("quotations.manage")
  @Get("admin/quotations/:id/pdf")
  adminPdf(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.sendPdf(user, id, "admin");
  }

  @Permissions("buyer.portal")
  @Post("buyer/quotations/:id/accept")
  accept(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { note?: string }) {
    return this.commerce.respond(user, id, "accept", body.note);
  }

  @Permissions("buyer.portal")
  @Post("buyer/quotations/:id/reject")
  reject(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { note?: string }) {
    return this.commerce.respond(user, id, "reject", body.note);
  }

  @Permissions("buyer.portal")
  @Post("buyer/quotations/:id/revision")
  revision(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { note?: string }) {
    return this.commerce.respond(user, id, "revision", body.note);
  }

  @Permissions("supplier.portal")
  @Get("supplier/listings")
  myListings(@CurrentUser() user: AuthUser) {
    return this.fulfilment.listings(user);
  }

  @Permissions("inventory.manage")
  @Get("admin/listings")
  allListings() {
    return this.fulfilment.listings(null);
  }

  @Permissions("supplier.portal")
  @Post("supplier/listings")
  createListing(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.fulfilment.saveListing(user, null, body);
  }

  @Permissions("supplier.portal")
  @Patch("supplier/listings/:id")
  updateListing(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: Record<string, unknown>) {
    return this.fulfilment.saveListing(user, id, body);
  }

  @Permissions("supplier.portal")
  @Post("supplier/listings/:id/submit")
  submitListing(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.fulfilment.submitListing(user, id);
  }

  @Permissions("supplier.portal")
  @Post("supplier/listings/:id/photos")
  @UseInterceptors(FileInterceptor("file", upload))
  async listingPhoto(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.documents.save({
      actor: user,
      file,
      category: "PRODUCT_IMAGE",
      visibility: "SUPPLIER",
      relatedType: "LISTING",
      relatedId: id,
      supplierCompanyId: user.companyId,
      ownerCompanyId: user.companyId,
      kind: "image",
    });
  }

  @Permissions("supplier.portal")
  @Post("supplier/listings/:id/reports")
  @UseInterceptors(FileInterceptor("file", upload))
  async listingReport(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.documents.save({
      actor: user,
      file,
      category: "LABORATORY_REPORT",
      visibility: "SUPPLIER",
      relatedType: "LISTING",
      relatedId: id,
      supplierCompanyId: user.companyId,
      ownerCompanyId: user.companyId,
    });
  }

  @Permissions("listings.review")
  @Post("admin/listings/:id/approve")
  approveListing(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { notes?: string }) {
    return this.fulfilment.reviewListing(user, id, "APPROVED", body.notes);
  }

  @Permissions("listings.review")
  @Post("admin/listings/:id/reject")
  rejectListing(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { notes?: string }) {
    return this.fulfilment.reviewListing(user, id, "REJECTED", body.notes);
  }

  @Permissions("inventory.manage")
  @Get("admin/inventory")
  inventory() {
    return this.fulfilment.listings(null);
  }

  @Permissions("inventory.manage")
  @Get("admin/inventory/:id/movements")
  movements(@Param("id") id: string) {
    return this.fulfilment.movements(id);
  }

  @Permissions("inventory.manage")
  @Post("admin/inventory/:id/adjust")
  adjust(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { quantityMt: string; note?: string }) {
    return this.fulfilment.adjustStock(user, id, body.quantityMt, body.note);
  }

  @Permissions("supplier.portal")
  @Post("supplier/listings/:id/stock")
  supplierStock(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body() body: { quantityMt: string; note?: string },
  ) {
    return this.fulfilment.adjustStock(user, id, body.quantityMt, body.note);
  }

  @Permissions("orders.manage")
  @Get("admin/orders")
  adminOrders(@CurrentUser() user: AuthUser) {
    return this.fulfilment.orders(user);
  }

  @Permissions("buyer.portal")
  @Get("buyer/orders")
  buyerOrders(@CurrentUser() user: AuthUser) {
    return this.fulfilment.orders(user);
  }

  @Permissions("orders.manage")
  @Get("admin/orders/:id")
  adminOrder(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.fulfilment.order(user, id);
  }

  @Permissions("buyer.portal")
  @Get("buyer/orders/:id")
  buyerOrder(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.fulfilment.order(user, id);
  }

  @Permissions("purchase_orders.manage")
  @Get("admin/purchase-orders")
  adminPos(@CurrentUser() user: AuthUser) {
    return this.fulfilment.purchaseOrders(user);
  }

  @Permissions("supplier.portal")
  @Get("supplier/purchase-orders")
  supplierPos(@CurrentUser() user: AuthUser) {
    return this.fulfilment.purchaseOrders(user);
  }

  @Permissions("purchase_orders.manage")
  @Post("admin/purchase-orders")
  issuePo(@CurrentUser() user: AuthUser, @Body() body: { salesOrderId: string; listingId?: string; terms?: string }) {
    return this.fulfilment.issuePurchaseOrder(user, body);
  }

  @Permissions("supplier.portal")
  @Post("supplier/purchase-orders/:id/acknowledge")
  acknowledge(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.fulfilment.acknowledge(user, id);
  }

  @Permissions("shipments.manage")
  @Get("admin/shipments")
  shipments() {
    return this.fulfilment.shipments();
  }

  @Permissions("shipments.manage")
  @Post("admin/shipments")
  createShipment(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      salesOrderId?: string;
      purchaseOrderId?: string;
      status?: ShipmentStatus;
      mode?: FreightMode;
      loadingPort?: string;
      destinationPort?: string;
      carrier?: string;
      trackingRef?: string;
      containerRef?: string;
      etd?: string;
      eta?: string;
      notes?: string;
    },
  ) {
    return this.fulfilment.recordShipment(user, body);
  }

  @Permissions("supplier.portal")
  @Post("supplier/purchase-orders/:id/dispatch")
  dispatch(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body()
    body: { status?: ShipmentStatus; mode?: FreightMode; carrier?: string; trackingRef?: string; notes?: string },
  ) {
    return this.fulfilment.recordShipment(user, { ...body, purchaseOrderId: id });
  }

  @Permissions("shipments.manage")
  @Patch("admin/shipments/:id")
  updateShipment(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body() body: { status: ShipmentStatus; notes?: string },
  ) {
    return this.fulfilment.updateShipment(user, id, body.status, body.notes);
  }

  private async sendPdf(user: AuthUser, id: string, audience: "admin" | "buyer") {
    const quotation = (await this.commerce.quotationFor(user, id, audience)) as unknown as {
      reference: string;
      sentAt: Date | string | null;
      createdAt: Date | string;
      validUntil: Date | string | null;
      currency: string;
      sellingPricePerMt: string;
      packagingAmount: string;
      freightAmount: string;
      taxRate: string;
      taxAmount: string;
      sellingTotal: string;
      incoterm: string | null;
      loadingPort: string | null;
      destinationPort: string | null;
      commercialTerms: string | null;
      deliveryTerms: string | null;
      specificationSnapshot: Record<string, unknown> | null;
      items: Array<{ description: string; quantityMt: string; amount: string }>;
      rfq: { companyName: string; email: string };
    };
    const snapshot = quotation.specificationSnapshot || {};
    const bytes = await this.pdf.quotation({
      reference: quotation.reference,
      issuedOn: dateText(quotation.sentAt || quotation.createdAt),
      validUntil: quotation.validUntil ? dateText(quotation.validUntil) : null,
      sellerName: "Lakshmi Enterprises",
      buyerName: quotation.rfq.companyName,
      buyerEmail: quotation.rfq.email,
      productName: String(snapshot.productName || quotation.items[0]?.description || "Mineral"),
      quantityMt: String(quotation.items[0]?.quantityMt || ""),
      currency: quotation.currency,
      unitPrice: String(quotation.sellingPricePerMt),
      goodsAmount: String(quotation.items[0]?.amount || ""),
      packagingAmount: String(quotation.packagingAmount),
      freightAmount: String(quotation.freightAmount),
      taxRate: String(quotation.taxRate),
      taxAmount: String(quotation.taxAmount),
      total: String(quotation.sellingTotal),
      incoterm: quotation.incoterm,
      loadingPort: quotation.loadingPort,
      destinationPort: quotation.destinationPort,
      commercialTerms: quotation.commercialTerms,
      deliveryTerms: quotation.deliveryTerms,
      specificationLines: Object.entries(snapshot)
        .filter(([key, value]) => value && !["productName", "isDemonstration"].includes(key))
        .map(([key, value]) => `${key}: ${value}`),
      demonstration: Boolean(snapshot.isDemonstration),
    });
    return new StreamableFile(bytes, {
      type: "application/pdf",
      disposition: `attachment; filename="${quotation.reference}.pdf"`,
    });
  }
}

function dateText(value: Date | string | null | undefined) {
  if (!value) return "";
  const text = value instanceof Date ? value.toISOString() : String(value);
  return text.slice(0, 10);
}
