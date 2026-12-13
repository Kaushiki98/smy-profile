import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Incoterm, RfqStatus } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";
import { AuditService } from "../common/audit.service";
import { AuthUser } from "../common/auth-user";
import { NotifyService } from "../common/notify.service";
import { hashesMatch, randomToken, sha256 } from "../common/crypto.util";
import { ReferenceService } from "../common/reference.service";
import { CURRENCY_FALLBACK, INCOTERMS } from "../common/constants";
import { MailService } from "../integrations/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import { assertPublicQuantity, d, isEnquiryEmail, listingMatch, parseRfqQuantity, quoteTotals } from "./calc";
import { redactQuotation } from "./redact";

const OPEN_RFQ: RfqStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "OFFERS_RECEIVED",
  "QUOTED",
  "REVISION_REQUESTED",
];

export type RfqInput = {
  productId: string;
  contactName: string;
  companyName: string;
  email: string;
  phone?: string;
  country?: string;
  grade?: string;
  quantityMt: string | number;
  sio2Requirement?: string;
  fe2o3Requirement?: string;
  ecRequirement?: string;
  meshSize?: string;
  micronSize?: string;
  quantityUnit?: string;
  packaging?: string;
  deliveryLocation?: string;
  destinationPort?: string;
  loadingPort?: string;
  incoterm?: string;
  currency?: string;
  requiredDeliveryDate?: string;
  additionalInfo?: string;
};

@Injectable()
export class CommerceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly refs: ReferenceService,
    private readonly audit: AuditService,
    private readonly notify: NotifyService,
    private readonly mail: MailService,
  ) {}

  async createRfq(input: RfqInput, actor: AuthUser | null, source: "PUBLIC" | "PORTAL") {
    const quantity = this.assertRfq(input);
    if (source === "PUBLIC") this.assertPublicTonnes(quantity);
    const product = await this.publishedProduct(input.productId);
    if (!product) throw new BadRequestException("Select a product from the catalogue");
    const guestToken = source === "PUBLIC" ? randomToken(24) : null;
    const company = actor?.companyId ? await this.prisma.company.findUnique({ where: { id: actor.companyId } }) : null;
    const rfq = await this.prisma.$transaction(async (tx) => {
      const reference = await this.refs.next(tx, "RFQ");
      return tx.rfq.create({
        data: {
          reference,
          source,
          status: source === "PUBLIC" ? "SUBMITTED" : "DRAFT",
          submittedAt: source === "PUBLIC" ? new Date() : null,
          buyerCompanyId: actor?.companyId ?? null,
          createdById: actor?.id ?? null,
          contactName: input.contactName.trim(),
          companyName: input.companyName.trim(),
          email: input.email.toLowerCase(),
          phone: input.phone || null,
          country: input.country || null,
          grade: input.grade || null,
          quantityMt: quantity.quantityMt,
          sio2Requirement: input.sio2Requirement || null,
          fe2o3Requirement: input.fe2o3Requirement || null,
          ecRequirement: input.ecRequirement || null,
          meshSize: input.meshSize || null,
          micronSize: input.micronSize || null,
          quantityUnit: quantity.quantityUnit,
          packaging: input.packaging || null,
          deliveryLocation: input.deliveryLocation || null,
          destinationPort: input.destinationPort || null,
          loadingPort: input.loadingPort || null,
          incoterm: this.incoterm(input.incoterm),
          currency: input.currency ? await this.currency(input.currency) : null,
          requiredDeliveryDate: input.requiredDeliveryDate ? new Date(input.requiredDeliveryDate) : null,
          additionalInfo: input.additionalInfo || null,
          guestUploadTokenHash: guestToken ? sha256(guestToken) : null,
          isDemonstration: company?.isDemonstration ?? false,
          items: {
            create: [
              {
                productId: product.id,
                grade: input.grade || null,
                quantityMt: quantity.quantityMt,
                specifications: this.itemSpecs(input, quantity),
              },
            ],
          },
        },
        include: { items: { include: { product: true } } },
      });
    });
    await this.audit.log(actor?.id ?? null, "rfq.created", "rfq", rfq.id, { reference: rfq.reference, source });
    if (rfq.status === "SUBMITTED") await this.announceRfq(rfq.reference, rfq.companyName, rfq.email, rfq.id);
    return { ...rfq, guestToken };
  }

  async updateDraft(actor: AuthUser, id: string, input: RfqInput) {
    const rfq = await this.ownedRfq(actor, id);
    if (rfq.status !== "DRAFT") throw new BadRequestException("Only draft enquiries can be edited");
    const quantity = this.assertRfq(input);
    const product = await this.publishedProduct(input.productId);
    if (!product) throw new BadRequestException("Select a product from the catalogue");
    await this.prisma.rfqItem.deleteMany({ where: { rfqId: id } });
    return this.prisma.rfq.update({
      where: { id },
      data: {
        contactName: input.contactName.trim(),
        companyName: input.companyName.trim(),
        email: input.email.toLowerCase(),
        phone: input.phone || null,
        country: input.country || null,
        grade: input.grade || null,
        quantityMt: quantity.quantityMt,
        sio2Requirement: input.sio2Requirement || null,
        fe2o3Requirement: input.fe2o3Requirement || null,
        ecRequirement: input.ecRequirement || null,
        meshSize: input.meshSize || null,
        micronSize: input.micronSize || null,
        quantityUnit: quantity.quantityUnit,
        packaging: input.packaging || null,
        deliveryLocation: input.deliveryLocation || null,
        destinationPort: input.destinationPort || null,
        loadingPort: input.loadingPort || null,
        incoterm: this.incoterm(input.incoterm),
        currency: input.currency ? await this.currency(input.currency) : null,
        requiredDeliveryDate: input.requiredDeliveryDate ? new Date(input.requiredDeliveryDate) : null,
        additionalInfo: input.additionalInfo || null,
        items: {
          create: [
            {
              productId: product.id,
              grade: input.grade || null,
              quantityMt: quantity.quantityMt,
              specifications: this.itemSpecs(input, quantity),
            },
          ],
        },
      },
      include: { items: { include: { product: true } } },
    });
  }

  async submitDraft(actor: AuthUser, id: string) {
    const rfq = await this.ownedRfq(actor, id);
    if (rfq.status !== "DRAFT") throw new BadRequestException("This enquiry is already submitted");
    const updated = await this.prisma.rfq.update({
      where: { id },
      data: { status: "SUBMITTED", submittedAt: new Date() },
    });
    await this.audit.log(actor.id, "rfq.submitted", "rfq", id, { reference: rfq.reference });
    await this.announceRfq(rfq.reference, rfq.companyName, rfq.email, id);
    return updated;
  }

  async cancel(actor: AuthUser, id: string) {
    const rfq = await this.ownedRfq(actor, id);
    const sent = await this.prisma.quotation.count({ where: { rfqId: id, status: { in: ["SENT", "ACCEPTED"] } } });
    if (sent) throw new BadRequestException("This enquiry already has a live quotation");
    if (!["DRAFT", "SUBMITTED", "UNDER_REVIEW", "ASSIGNED"].includes(rfq.status)) {
      throw new BadRequestException("This enquiry can no longer be cancelled");
    }
    const updated = await this.prisma.rfq.update({ where: { id }, data: { status: "CANCELLED" } });
    await this.audit.log(actor.id, "rfq.cancelled", "rfq", id);
    return updated;
  }

  async buyerRfqs(actor: AuthUser) {
    return this.prisma.rfq.findMany({
      where: { buyerCompanyId: actor.companyId, deletedAt: null },
      include: {
        items: { include: { product: true } },
        quotations: { select: { id: true, reference: true, status: true, sellingTotal: true, currency: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async buyerRfq(actor: AuthUser, id: string) {
    const rfq = await this.prisma.rfq.findFirst({
      where: { id, buyerCompanyId: actor.companyId ?? "none", deletedAt: null },
      include: { items: { include: { product: true } }, quotations: true },
    });
    if (!rfq) throw new NotFoundException("Enquiry not found");
    return {
      ...rfq,
      quotations: rfq.quotations
        .filter((item) => item.status !== "DRAFT")
        .map((item) => redactQuotation(item, "buyer")),
    };
  }

  async adminRfqs(status?: string) {
    return this.prisma.rfq.findMany({
      where: { deletedAt: null, ...(status ? { status: status as RfqStatus } : {}) },
      include: {
        items: { include: { product: true } },
        buyerCompany: true,
        _count: { select: { offers: true, assignments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async adminRfq(id: string) {
    const rfq = await this.prisma.rfq.findFirst({
      where: { id, deletedAt: null },
      include: {
        items: { include: { product: true } },
        buyerCompany: true,
        assignments: { include: { supplierCompany: true, offer: true } },
        quotations: { include: { items: true } },
      },
    });
    if (!rfq) throw new NotFoundException("Enquiry not found");
    return rfq;
  }

  async matches(id: string) {
    const rfq = await this.adminRfq(id);
    const productId = rfq.items[0]?.productId;
    const listings = await this.prisma.supplierListing.findMany({
      where: { deletedAt: null, productId },
      include: { supplierCompany: true, inventory: true, product: true },
    });
    return listings.map((listing) => {
      const onHand = listing.inventory?.onHandMt ?? listing.availableStockMt;
      const reserved = listing.inventory?.reservedMt ?? listing.reservedMt;
      const verdict = listingMatch({
        sameProduct: listing.productId === productId,
        approved: listing.status === "APPROVED",
        onHand,
        reserved,
        quantity: rfq.quantityMt,
        listingGrade: listing.grade,
        requestedGrade: rfq.grade,
        listingLocation: listing.materialLocation,
        deliveryLocation: rfq.deliveryLocation,
      });
      return {
        listingId: listing.id,
        supplier: listing.supplierCompany.legalName,
        supplierCompanyId: listing.supplierCompanyId,
        grade: listing.grade,
        location: listing.materialLocation,
        availableMt: d(onHand).sub(d(reserved)).toString(),
        pricePerMt: listing.expectedPricePerMt?.toString() ?? null,
        currency: listing.currency,
        isDemonstration: listing.isDemonstration,
        ...verdict,
      };
    });
  }

  async assign(actor: AuthUser, rfqId: string, supplierCompanyIds: string[], message?: string) {
    const rfq = await this.adminRfq(rfqId);
    if (!OPEN_RFQ.includes(rfq.status) && rfq.status !== "SUBMITTED")
      throw new BadRequestException("This enquiry cannot be assigned");
    const suppliers = await this.prisma.company.findMany({
      where: { id: { in: supplierCompanyIds }, type: "SUPPLIER", status: "APPROVED", deletedAt: null },
      include: { users: { where: { status: "ACTIVE", deletedAt: null } } },
    });
    if (!supplierCompanyIds.length || suppliers.length !== new Set(supplierCompanyIds).size) {
      throw new BadRequestException("Choose approved suppliers");
    }
    await this.prisma.$transaction(async (tx) => {
      for (const supplier of suppliers) {
        await tx.supplierRfqAssignment.upsert({
          where: { rfqId_supplierCompanyId: { rfqId, supplierCompanyId: supplier.id } },
          create: {
            rfqId,
            supplierCompanyId: supplier.id,
            message: message || null,
            assignedById: actor.id,
            status: "ASSIGNED",
          },
          update: { message: message || null, status: "ASSIGNED", assignedById: actor.id },
        });
      }
      if (["SUBMITTED", "UNDER_REVIEW"].includes(rfq.status)) {
        await tx.rfq.update({ where: { id: rfqId }, data: { status: "ASSIGNED" } });
      }
    });
    await this.notify.push(
      suppliers.flatMap((supplier) => supplier.users.map((user) => user.id)),
      `RFQ ${rfq.reference} assigned`,
      `${rfq.quantityMt.toString()} MT ${rfq.items[0]?.product.name ?? "material"} needs your offer.`,
      `/supplier/rfqs`,
    );
    await this.audit.log(actor.id, "rfq.assigned", "rfq", rfqId, { suppliers: supplierCompanyIds });
    return { ok: true };
  }

  async supplierAssignments(actor: AuthUser) {
    return this.prisma.supplierRfqAssignment.findMany({
      where: { supplierCompanyId: actor.companyId ?? "none" },
      include: { rfq: { include: { items: { include: { product: true } } } }, offer: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async supplierAssignment(actor: AuthUser, id: string) {
    const assignment = await this.prisma.supplierRfqAssignment.findFirst({
      where: { id, supplierCompanyId: actor.companyId ?? "none" },
      include: { rfq: { include: { items: { include: { product: true } } } }, offer: { include: { listing: true } } },
    });
    if (!assignment) throw new NotFoundException("Assignment not found");
    if (assignment.status === "ASSIGNED") {
      await this.prisma.supplierRfqAssignment.update({ where: { id }, data: { status: "VIEWED" } });
    }
    return {
      id: assignment.id,
      status: assignment.status,
      message: assignment.message,
      offer: assignment.offer,
      rfq: {
        reference: assignment.rfq.reference,
        status: assignment.rfq.status,
        grade: assignment.rfq.grade,
        quantityMt: assignment.rfq.quantityMt,
        sio2Requirement: assignment.rfq.sio2Requirement,
        fe2o3Requirement: assignment.rfq.fe2o3Requirement,
        ecRequirement: assignment.rfq.ecRequirement,
        meshSize: assignment.rfq.meshSize,
        packaging: assignment.rfq.packaging,
        deliveryLocation: assignment.rfq.deliveryLocation,
        destinationPort: assignment.rfq.destinationPort,
        incoterm: assignment.rfq.incoterm,
        country: assignment.rfq.country,
        companyName: assignment.rfq.companyName,
        requiredDeliveryDate: assignment.rfq.requiredDeliveryDate,
        product: assignment.rfq.items[0]?.product ?? null,
        isDemonstration: assignment.rfq.isDemonstration,
      },
    };
  }

  async declineAssignment(actor: AuthUser, id: string) {
    const assignment = await this.mustAssignment(actor, id);
    await this.prisma.supplierRfqAssignment.update({ where: { id: assignment.id }, data: { status: "DECLINED" } });
    await this.audit.log(actor.id, "assignment.declined", "assignment", id);
    return { ok: true };
  }

  async submitOffer(
    actor: AuthUser,
    assignmentId: string,
    body: {
      listingId?: string;
      pricePerMt: string | number;
      currency: string;
      quantityMt: string | number;
      packaging?: string;
      loadingPort?: string;
      leadTimeDays?: number;
      validUntil?: string;
      notes?: string;
    },
  ) {
    const assignment = await this.mustAssignment(actor, assignmentId);
    if (["CANCELLED", "CONVERTED", "ACCEPTED", "REJECTED"].includes(assignment.rfq.status)) {
      throw new BadRequestException("This enquiry is closed");
    }
    if (assignment.status === "DECLINED") throw new BadRequestException("This assignment was declined");
    const price = new Decimal(body.pricePerMt);
    const quantity = new Decimal(body.quantityMt);
    if (price.lte(0) || quantity.lte(0)) throw new BadRequestException("Enter a price and quantity");
    if (body.listingId) {
      const listing = await this.prisma.supplierListing.findFirst({
        where: { id: body.listingId, supplierCompanyId: actor.companyId ?? "none", deletedAt: null },
      });
      if (!listing) throw new BadRequestException("That material listing is not yours");
    }
    const currency = await this.currency(body.currency);
    const data = {
      pricePerMt: price,
      currency,
      quantityMt: quantity,
      packaging: body.packaging || null,
      loadingPort: body.loadingPort || null,
      leadTimeDays: body.leadTimeDays ?? null,
      validUntil: body.validUntil ? new Date(body.validUntil) : null,
      notes: body.notes || null,
      listingId: body.listingId || null,
      status: assignment.offer ? ("REVISED" as const) : ("SUBMITTED" as const),
    };
    const offer = assignment.offer
      ? await this.prisma.supplierOffer.update({ where: { id: assignment.offer.id }, data })
      : await this.prisma.supplierOffer.create({
          data: { ...data, assignmentId: assignment.id, rfqId: assignment.rfqId, supplierCompanyId: actor.companyId! },
        });
    await this.prisma.supplierRfqAssignment.update({ where: { id: assignment.id }, data: { status: "OFFERED" } });
    if (["ASSIGNED", "UNDER_REVIEW", "SUBMITTED", "OFFERS_RECEIVED"].includes(assignment.rfq.status)) {
      await this.prisma.rfq.update({ where: { id: assignment.rfqId }, data: { status: "OFFERS_RECEIVED" } });
    }
    await this.notify.staff(
      "Supplier offer received",
      `${assignment.rfq.reference} has a new offer.`,
      `/admin/rfqs/${assignment.rfqId}`,
    );
    await this.audit.log(actor.id, "offer.submitted", "offer", offer.id, { rfqId: assignment.rfqId });
    return offer;
  }

  async offers(actor: AuthUser | null, rfqId?: string) {
    return this.prisma.supplierOffer.findMany({
      where: {
        ...(rfqId ? { rfqId } : {}),
        ...(actor?.companyType === "SUPPLIER" ? { supplierCompanyId: actor.companyId ?? "none" } : {}),
      },
      include: {
        supplierCompany: { select: { id: true, legalName: true, isDemonstration: true } },
        listing: true,
        rfq: { select: { reference: true, quantityMt: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async createQuotation(
    actor: AuthUser,
    body: {
      offerId: string;
      sellingPricePerMt: string | number;
      procurementPricePerMt?: string | number;
      packagingAmount?: string | number;
      freightAmount?: string | number;
      taxRate?: string | number;
      quantityMt?: string | number;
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
    const offer = await this.prisma.supplierOffer.findUnique({
      where: { id: body.offerId },
      include: { rfq: { include: { items: { include: { product: true } } } }, listing: true },
    });
    if (!offer || !["SUBMITTED", "REVISED"].includes(offer.status))
      throw new BadRequestException("Choose an open supplier offer");
    const procurement =
      body.procurementPricePerMt !== undefined && body.procurementPricePerMt !== null
        ? new Decimal(body.procurementPricePerMt)
        : offer.pricePerMt;
    const selling = new Decimal(body.sellingPricePerMt);
    const quantity = new Decimal(body.quantityMt ?? offer.rfq.quantityMt);
    if (selling.lte(0) || procurement.lt(0) || quantity.lte(0))
      throw new BadRequestException("Check the price and quantity");
    const totals = quoteTotals({
      procurementPricePerMt: procurement,
      sellingPricePerMt: selling,
      quantityMt: quantity,
      packagingAmount: body.packagingAmount ?? 0,
      freightAmount: body.freightAmount ?? 0,
      taxRatePercent: body.taxRate ?? 0,
    });
    const currency = await this.currency(body.currency || offer.currency);
    const productName = offer.rfq.items[0]?.product.name || "Mineral";
    const quotation = await this.prisma.$transaction(async (tx) => {
      const reference = await this.refs.next(tx, "QUO");
      return tx.quotation.create({
        data: {
          reference,
          rfqId: offer.rfqId,
          buyerCompanyId: offer.rfq.buyerCompanyId,
          offerId: offer.id,
          status: "DRAFT",
          currency,
          procurementPricePerMt: procurement,
          sellingPricePerMt: selling,
          quantityMt: quantity,
          packagingAmount: new Decimal(body.packagingAmount ?? 0),
          freightAmount: new Decimal(body.freightAmount ?? 0),
          taxRate: new Decimal(body.taxRate ?? 0),
          taxAmount: totals.taxAmount,
          sellingSubtotal: totals.sellingSubtotal,
          sellingTotal: totals.sellingTotal,
          procurementTotal: totals.procurementTotal,
          materialMargin: totals.materialMargin,
          incoterm: this.incoterm(body.incoterm) ?? offer.rfq.incoterm,
          loadingPort: body.loadingPort || offer.loadingPort,
          destinationPort: body.destinationPort || offer.rfq.destinationPort,
          commercialTerms: body.commercialTerms || null,
          deliveryTerms: body.deliveryTerms || null,
          validUntil: body.validUntil ? new Date(body.validUntil) : null,
          revisionOfId: body.revisionOfId || null,
          specificationSnapshot: {
            productName,
            grade: offer.rfq.grade,
            sio2: offer.listing?.sio2?.toString() ?? null,
            fe2o3: offer.listing?.fe2o3?.toString() ?? null,
            al2o3: offer.listing?.al2o3?.toString() ?? null,
            electricalConductivity: offer.listing?.electricalConductivity?.toString() ?? null,
            ecUnit: offer.listing?.ecUnit ?? null,
            moisture: offer.listing?.moisture?.toString() ?? null,
            size: offer.listing?.size ?? null,
            mesh: offer.listing?.mesh ?? offer.rfq.meshSize,
            isDemonstration: Boolean(offer.listing?.isDemonstration || offer.rfq.isDemonstration),
          },
          items: {
            create: [{ description: productName, quantityMt: quantity, unitPrice: selling, amount: totals.goods }],
          },
        },
        include: { items: true, rfq: true },
      });
    });
    await this.audit.log(actor.id, "quotation.created", "quotation", quotation.id, {
      reference: quotation.reference,
      procurementOverridden: body.procurementPricePerMt !== undefined && body.procurementPricePerMt !== null,
    });
    return quotation;
  }

  async updateQuotation(actor: AuthUser, id: string, body: Record<string, unknown>) {
    const current = await this.prisma.quotation.findUnique({ where: { id }, include: { items: true } });
    if (!current || current.status !== "DRAFT") throw new BadRequestException("Only draft quotations can be edited");
    const totals = quoteTotals({
      procurementPricePerMt: (body.procurementPricePerMt as string) ?? current.procurementPricePerMt,
      sellingPricePerMt: (body.sellingPricePerMt as string) ?? current.sellingPricePerMt,
      quantityMt: (body.quantityMt as string) ?? current.quantityMt,
      packagingAmount: (body.packagingAmount as string) ?? current.packagingAmount,
      freightAmount: (body.freightAmount as string) ?? current.freightAmount,
      taxRatePercent: (body.taxRate as string) ?? current.taxRate,
    });
    const selling = new Decimal((body.sellingPricePerMt as string) ?? current.sellingPricePerMt);
    const quantity = new Decimal((body.quantityMt as string) ?? current.quantityMt);
    const updated = await this.prisma.quotation.update({
      where: { id },
      data: {
        procurementPricePerMt: new Decimal((body.procurementPricePerMt as string) ?? current.procurementPricePerMt),
        sellingPricePerMt: selling,
        quantityMt: quantity,
        packagingAmount: new Decimal((body.packagingAmount as string) ?? current.packagingAmount),
        freightAmount: new Decimal((body.freightAmount as string) ?? current.freightAmount),
        taxRate: new Decimal((body.taxRate as string) ?? current.taxRate),
        taxAmount: totals.taxAmount,
        sellingSubtotal: totals.sellingSubtotal,
        sellingTotal: totals.sellingTotal,
        procurementTotal: totals.procurementTotal,
        materialMargin: totals.materialMargin,
        commercialTerms:
          body.commercialTerms !== undefined ? String(body.commercialTerms || "") : current.commercialTerms,
        deliveryTerms: body.deliveryTerms !== undefined ? String(body.deliveryTerms || "") : current.deliveryTerms,
        validUntil: body.validUntil ? new Date(String(body.validUntil)) : current.validUntil,
        incoterm: body.incoterm ? this.incoterm(String(body.incoterm)) : current.incoterm,
        items: {
          update: {
            where: { id: current.items[0]?.id },
            data: { quantityMt: quantity, unitPrice: selling, amount: totals.goods },
          },
        },
      },
      include: { items: true },
    });
    await this.audit.log(actor.id, "quotation.updated", "quotation", id);
    return updated;
  }

  async sendQuotation(actor: AuthUser, id: string) {
    const quotation = await this.prisma.quotation.findUnique({
      where: { id },
      include: { rfq: true, buyerCompany: { include: { users: true } } },
    });
    if (!quotation || quotation.status !== "DRAFT") throw new BadRequestException("This quotation is not a draft");
    if (!quotation.commercialTerms || !quotation.deliveryTerms || !quotation.validUntil) {
      throw new BadRequestException("Add commercial terms, delivery terms and a validity date before sending");
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.quotation.updateMany({
        where: { rfqId: quotation.rfqId, status: "SENT", id: { not: id } },
        data: { status: "SUPERSEDED" },
      });
      await tx.quotation.update({ where: { id }, data: { status: "SENT", sentAt: new Date() } });
      await tx.rfq.update({ where: { id: quotation.rfqId }, data: { status: "QUOTED" } });
    });
    const recipients = quotation.buyerCompany?.users.filter((user) => user.status === "ACTIVE") ?? [];
    await this.notify.push(
      recipients.map((user) => user.id),
      `Quotation ${quotation.reference}`,
      `A quotation is ready for ${quotation.rfq.reference}.`,
      `/buyer/quotations/${id}`,
    );
    await this.mail.send(
      quotation.rfq.email,
      `Quotation ${quotation.reference}`,
      `A quotation for ${quotation.rfq.reference} is ready in your buyer portal. Procurement cost and margin are not included in this message.`,
    );
    await this.audit.log(actor.id, "quotation.sent", "quotation", id);
    return { ok: true };
  }

  listQuotations() {
    return this.prisma.quotation.findMany({
      include: {
        items: true,
        rfq: { select: { reference: true, companyName: true } },
        offer: { select: { id: true, pricePerMt: true, currency: true, supplierCompanyId: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  allAssignments() {
    return this.prisma.supplierRfqAssignment.findMany({
      include: {
        supplierCompany: true,
        rfq: { select: { reference: true, status: true, quantityMt: true } },
        offer: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async buyerQuotations(actor: AuthUser) {
    const rows = await this.prisma.quotation.findMany({
      where: { buyerCompanyId: actor.companyId ?? "none", status: { not: "DRAFT" } },
      include: { items: true, rfq: { select: { reference: true } } },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((row) => redactQuotation(row, "buyer"));
  }

  async quotationFor(actor: AuthUser, id: string, audience: "admin" | "buyer") {
    const quotation = await this.prisma.quotation.findFirst({
      where: {
        id,
        ...(audience === "buyer" ? { buyerCompanyId: actor.companyId ?? "none", status: { not: "DRAFT" } } : {}),
      },
      include: {
        items: true,
        rfq: { include: { items: { include: { product: true } } } },
        offer: audience === "admin",
      },
    });
    if (!quotation) throw new NotFoundException("Quotation not found");
    return audience === "admin" ? quotation : redactQuotation(quotation, "buyer");
  }

  async respond(actor: AuthUser, id: string, action: "accept" | "reject" | "revision", note?: string) {
    const quotation = await this.prisma.quotation.findFirst({
      where: { id, buyerCompanyId: actor.companyId ?? "none" },
      include: { rfq: { include: { items: { include: { product: true } } } }, offer: true },
    });
    if (!quotation || quotation.status !== "SENT")
      throw new BadRequestException("This quotation is not awaiting a response");
    if (quotation.validUntil && quotation.validUntil < new Date(new Date().toDateString())) {
      await this.prisma.quotation.update({ where: { id }, data: { status: "EXPIRED" } });
      throw new BadRequestException("This quotation has expired");
    }
    if (action === "revision") {
      await this.prisma.quotation.update({
        where: { id },
        data: { status: "REVISION_REQUESTED", buyerNote: note || null, respondedAt: new Date() },
      });
      await this.prisma.rfq.update({ where: { id: quotation.rfqId }, data: { status: "REVISION_REQUESTED" } });
      await this.notify.staff(
        "Quotation revision requested",
        `${quotation.reference}: ${note || "No note"}`,
        `/admin/quotations/${id}`,
      );
      await this.audit.log(actor.id, "quotation.revision_requested", "quotation", id, { note });
      return { ok: true };
    }
    if (action === "reject") {
      await this.prisma.quotation.update({
        where: { id },
        data: { status: "REJECTED", buyerNote: note || null, respondedAt: new Date() },
      });
      await this.prisma.rfq.update({ where: { id: quotation.rfqId }, data: { status: "OFFERS_RECEIVED" } });
      await this.notify.staff("Quotation rejected", quotation.reference, `/admin/quotations/${id}`);
      await this.audit.log(actor.id, "quotation.rejected", "quotation", id);
      return { ok: true };
    }
    const order = await this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        Array<{ status: string }>
      >`SELECT status FROM quotations WHERE id = ${id}::uuid FOR UPDATE`;
      if (locked[0]?.status !== "SENT") throw new BadRequestException("This quotation is no longer open");
      await tx.quotation.update({
        where: { id },
        data: { status: "ACCEPTED", buyerNote: note || null, respondedAt: new Date() },
      });
      await tx.quotation.updateMany({
        where: { rfqId: quotation.rfqId, id: { not: id }, status: { in: ["SENT", "DRAFT"] } },
        data: { status: "SUPERSEDED" },
      });
      if (quotation.offerId)
        await tx.supplierOffer.update({ where: { id: quotation.offerId }, data: { status: "ACCEPTED" } });
      const reference = await this.refs.next(tx, "SO");
      const created = await tx.salesOrder.create({
        data: {
          reference,
          quotationId: quotation.id,
          rfqId: quotation.rfqId,
          buyerCompanyId: quotation.buyerCompanyId,
          productName: quotation.rfq.items[0]?.product.name || "Mineral",
          quantityMt: quotation.quantityMt,
          currency: quotation.currency,
          sellingTotal: quotation.sellingTotal,
          incoterm: quotation.incoterm,
          deliveryTerms: quotation.deliveryTerms,
          status: "CONFIRMED",
        },
      });
      await tx.rfq.update({ where: { id: quotation.rfqId }, data: { status: "CONVERTED" } });
      return created;
    });
    await this.notify.staff(
      "Quotation accepted",
      `${quotation.reference} became sales order ${order.reference}.`,
      `/admin/orders/${order.id}`,
    );
    await this.audit.log(actor.id, "quotation.accepted", "order", order.id, { quotationId: id });
    return order;
  }

  async assertGuestOrOwner(rfqId: string, actor: AuthUser | null, guestToken?: string) {
    const rfq = await this.prisma.rfq.findFirst({ where: { id: rfqId, deletedAt: null } });
    if (!rfq) throw new NotFoundException("Enquiry not found");
    if (actor?.roles.some((role) => ["SUPER_ADMIN", "ADMIN", "SALES"].includes(role))) return rfq;
    if (actor?.companyId && actor.companyId === rfq.buyerCompanyId) return rfq;
    if (guestToken && rfq.guestUploadTokenHash && hashesMatch(sha256(guestToken), rfq.guestUploadTokenHash)) return rfq;
    throw new ForbiddenException("You cannot attach a file to this enquiry");
  }

  private async announceRfq(reference: string, company: string, email: string, id: string) {
    await this.notify.staff("New RFQ", `${reference} from ${company}.`, `/admin/rfqs/${id}`);
    await this.mail.send(
      email,
      `Enquiry received ${reference}`,
      `Thank you. Your enquiry reference is ${reference}. A member of the team will review the requirement.`,
    );
  }

  private async ownedRfq(actor: AuthUser, id: string) {
    const rfq = await this.prisma.rfq.findFirst({
      where: { id, buyerCompanyId: actor.companyId ?? "none", deletedAt: null },
    });
    if (!rfq) throw new NotFoundException("Enquiry not found");
    return rfq;
  }

  private async mustAssignment(actor: AuthUser, id: string) {
    const assignment = await this.prisma.supplierRfqAssignment.findFirst({
      where: { id, supplierCompanyId: actor.companyId ?? "none" },
      include: { rfq: true, offer: true },
    });
    if (!assignment) throw new NotFoundException("Assignment not found");
    return assignment;
  }

  private assertRfq(input: RfqInput) {
    if (!input.contactName?.trim() || !input.companyName?.trim() || !input.email?.trim()) {
      throw new BadRequestException("Name, company and email are required");
    }
    if (!isEnquiryEmail(input.email)) {
      throw new BadRequestException("Enter a valid email");
    }
    try {
      return parseRfqQuantity(input.quantityMt, input.quantityUnit);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "Enter a quantity");
    }
  }

  private assertPublicTonnes(quantity: ReturnType<typeof parseRfqQuantity>) {
    try {
      assertPublicQuantity(quantity);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : "Enter a quantity from 10 to 1000000 tonnes",
      );
    }
  }

  private itemSpecs(input: RfqInput, quantity: { quantityUnit: string }) {
    return {
      sio2: input.sio2Requirement || null,
      fe2o3: input.fe2o3Requirement || null,
      ec: input.ecRequirement || null,
      mesh: input.meshSize || null,
      micron: input.micronSize || null,
      unit: quantity.quantityUnit,
      enteredQuantity: String(input.quantityMt),
      packaging: input.packaging || null,
      additional: input.additionalInfo || null,
    };
  }

  private async publishedProduct(idOrSlug: string) {
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idOrSlug);
    return this.prisma.product.findFirst({
      where: { deletedAt: null, isPublished: true, ...(uuid ? { id: idOrSlug } : { slug: idOrSlug }) },
    });
  }

  private incoterm(value?: string | null): Incoterm | null {
    if (!value) return null;
    if (!INCOTERMS.includes(value as (typeof INCOTERMS)[number]))
      throw new BadRequestException("Choose a supported Incoterm");
    return value as Incoterm;
  }

  private async currency(value: string) {
    const code = value.toUpperCase();
    const settings = await this.prisma.siteSetting.findUnique({ where: { key: "company" } });
    const allowed = ((settings?.value as { currencies?: string[] } | null)?.currencies ?? [...CURRENCY_FALLBACK]).map(
      (item) => item.toUpperCase(),
    );
    if (!allowed.includes(code)) throw new BadRequestException("That currency is not enabled");
    return code;
  }
}
