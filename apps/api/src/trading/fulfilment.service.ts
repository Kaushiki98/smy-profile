import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { FreightMode, ShipmentStatus } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";
import { AuditService } from "../common/audit.service";
import { AuthUser } from "../common/auth-user";
import { NotifyService } from "../common/notify.service";
import { ReferenceService } from "../common/reference.service";
import { PrismaService } from "../prisma/prisma.service";
import { canReserve } from "./calc";

const listingSelect = {
  product: true,
  inventory: true,
  supplierCompany: { select: { id: true, legalName: true, isDemonstration: true } },
} as const;

@Injectable()
export class FulfilmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly refs: ReferenceService,
    private readonly audit: AuditService,
    private readonly notify: NotifyService,
  ) {}

  async listings(actor: AuthUser | null) {
    return this.prisma.supplierListing.findMany({
      where: {
        deletedAt: null,
        ...(actor?.companyType === "SUPPLIER" ? { supplierCompanyId: actor.companyId ?? "none" } : {}),
      },
      include: listingSelect,
      orderBy: { createdAt: "desc" },
    });
  }

  async saveListing(actor: AuthUser, id: string | null, body: Record<string, unknown>) {
    if (!actor.companyId) throw new BadRequestException("A supplier company is required");
    const product = await this.prisma.product.findFirst({
      where: { id: String(body.productId || ""), deletedAt: null },
    });
    if (!product) throw new BadRequestException("Select a product");
    const data = {
      supplierCompanyId: actor.companyId,
      productId: product.id,
      materialType: this.text(body.materialType),
      grade: this.text(body.grade),
      sio2: this.decimal(body.sio2),
      fe2o3: this.decimal(body.fe2o3),
      al2o3: this.decimal(body.al2o3),
      electricalConductivity: this.decimal(body.electricalConductivity),
      ecUnit: this.text(body.ecUnit),
      moisture: this.decimal(body.moisture),
      size: this.text(body.size),
      mesh: this.text(body.mesh),
      minimumOrderMt: this.decimal(body.minimumOrderMt) ?? new Decimal(0),
      expectedPricePerMt: this.decimal(body.expectedPricePerMt),
      currency: String(body.currency || "INR").toUpperCase(),
      materialLocation: this.text(body.materialLocation),
      packaging: this.text(body.packaging),
      loadingAvailability: this.text(body.loadingAvailability),
      stockAvailableOn: body.stockAvailableOn ? new Date(String(body.stockAvailableOn)) : null,
      isDemonstration: actor.isDemonstration,
    };
    if (id) {
      const existing = await this.prisma.supplierListing.findFirst({
        where: { id, supplierCompanyId: actor.companyId, deletedAt: null },
      });
      if (!existing) throw new NotFoundException("Listing not found");
      if (existing.status === "APPROVED") {
        return this.prisma.supplierListing.update({
          where: { id },
          data: { ...data, status: "PENDING_REVIEW" },
          include: listingSelect,
        });
      }
      return this.prisma.supplierListing.update({ where: { id }, data, include: listingSelect });
    }
    const stock = this.decimal(body.availableStockMt) ?? new Decimal(0);
    if (stock.lt(0)) throw new BadRequestException("Stock cannot be negative");
    return this.prisma.supplierListing.create({
      data: {
        ...data,
        availableStockMt: stock,
        status: "DRAFT",
        inventory: { create: { onHandMt: stock, reservedMt: 0 } },
        movements: { create: { type: "IN", quantityMt: stock, notes: "Opening stock", createdById: actor.id } },
      },
      include: listingSelect,
    });
  }

  async submitListing(actor: AuthUser, id: string) {
    const listing = await this.ownedListing(actor, id);
    const updated = await this.prisma.supplierListing.update({
      where: { id: listing.id },
      data: { status: "PENDING_REVIEW" },
    });
    await this.notify.staff(
      "Listing awaiting review",
      `${listing.grade || "Material"} listing is ready for review.`,
      "/admin/inventory",
    );
    await this.audit.log(actor.id, "listing.submitted", "listing", id);
    return updated;
  }

  async reviewListing(actor: AuthUser, id: string, decision: "APPROVED" | "REJECTED", notes?: string) {
    const listing = await this.prisma.supplierListing.findFirst({
      where: { id, deletedAt: null },
      include: { supplierCompany: { include: { users: true } } },
    });
    if (!listing) throw new NotFoundException("Listing not found");
    const updated = await this.prisma.supplierListing.update({
      where: { id },
      data: { status: decision, reviewNotes: notes || null, reviewedById: actor.id },
    });
    await this.notify.push(
      listing.supplierCompany.users.map((user) => user.id),
      `Listing ${decision.toLowerCase()}`,
      notes || "Your material listing was reviewed.",
      "/supplier/materials",
    );
    await this.audit.log(actor.id, `listing.${decision.toLowerCase()}`, "listing", id);
    return updated;
  }

  async adjustStock(actor: AuthUser, listingId: string, quantityMt: string, note?: string) {
    const listing =
      actor.companyType === "SUPPLIER"
        ? await this.ownedListing(actor, listingId)
        : await this.prisma.supplierListing.findFirst({ where: { id: listingId, deletedAt: null } });
    if (!listing) throw new NotFoundException("Listing not found");
    const next = new Decimal(quantityMt);
    if (next.lt(0)) throw new BadRequestException("Stock cannot be negative");
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM inventory WHERE listing_id = ${listing.id}::uuid FOR UPDATE`;
      const inventory = await tx.inventory.findUnique({ where: { listingId: listing.id } });
      if (!inventory) throw new BadRequestException("Inventory record is missing");
      if (next.lt(inventory.reservedMt))
        throw new BadRequestException("On-hand stock cannot fall below the reserved quantity");
      await tx.inventory.update({ where: { listingId: listing.id }, data: { onHandMt: next } });
      await tx.supplierListing.update({ where: { id: listing.id }, data: { availableStockMt: next } });
      await tx.stockMovement.create({
        data: {
          listingId: listing.id,
          type: "ADJUST",
          quantityMt: next,
          notes: note || "Stock adjustment",
          createdById: actor.id,
        },
      });
      await this.audit.log(actor.id, "inventory.adjusted", "listing", listing.id, { onHandMt: next.toString() });
      return { onHandMt: next.toString(), reservedMt: inventory.reservedMt.toString() };
    });
  }

  movements(listingId: string) {
    return this.prisma.stockMovement.findMany({ where: { listingId }, orderBy: { createdAt: "desc" } });
  }

  async orders(actor: AuthUser) {
    const where = actor.companyType === "BUYER" ? { buyerCompanyId: actor.companyId ?? "none" } : {};
    return this.prisma.salesOrder.findMany({
      where,
      include: {
        quotation: { select: { reference: true } },
        shipments: true,
        purchaseOrders: { select: { id: true, reference: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async order(actor: AuthUser, id: string) {
    const row = await this.prisma.salesOrder.findFirst({
      where: { id, ...(actor.companyType === "BUYER" ? { buyerCompanyId: actor.companyId ?? "none" } : {}) },
      include: { quotation: true, shipments: true, purchaseOrders: true, payments: true, rfq: true },
    });
    if (!row) throw new NotFoundException("Order not found");
    if (actor.companyType === "BUYER") {
      const { quotation, purchaseOrders, payments, ...rest } = row;
      return {
        ...rest,
        purchaseOrders: purchaseOrders.map((po) => ({ id: po.id, reference: po.reference, status: po.status })),
        payments: payments.filter((payment) => payment.direction === "RECEIVABLE"),
        quotation: quotation
          ? {
              reference: quotation.reference,
              currency: quotation.currency,
              sellingTotal: quotation.sellingTotal,
              incoterm: quotation.incoterm,
            }
          : null,
      };
    }
    return row;
  }

  async purchaseOrders(actor: AuthUser) {
    return this.prisma.purchaseOrder.findMany({
      where: actor.companyType === "SUPPLIER" ? { supplierCompanyId: actor.companyId ?? "none" } : {},
      include: { salesOrder: true, supplierCompany: { select: { legalName: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async issuePurchaseOrder(actor: AuthUser, body: { salesOrderId: string; listingId?: string; terms?: string }) {
    const order = await this.prisma.salesOrder.findUnique({
      where: { id: body.salesOrderId },
      include: { quotation: { include: { offer: true } }, purchaseOrders: true },
    });
    if (!order || ["CANCELLED", "COMPLETED"].includes(order.status))
      throw new BadRequestException("This sales order cannot be procured");
    if (order.purchaseOrders.some((po) => !["CANCELLED"].includes(po.status)))
      throw new BadRequestException("A purchase order already exists for this sales order");
    const listingId = body.listingId || order.quotation.offer?.listingId;
    if (!listingId) throw new BadRequestException("Select the supplier listing to reserve");
    const listing = await this.prisma.supplierListing.findFirst({
      where: { id: listingId, deletedAt: null, status: "APPROVED" },
      include: { supplierCompany: { include: { users: true } } },
    });
    if (!listing) throw new BadRequestException("Approved listing not found");
    if (order.quotation.offer && listing.supplierCompanyId !== order.quotation.offer.supplierCompanyId) {
      throw new BadRequestException("The listing belongs to a different supplier than the accepted offer");
    }
    const po = await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM inventory WHERE listing_id = ${listing.id}::uuid FOR UPDATE`;
      const inventory = await tx.inventory.findUnique({ where: { listingId: listing.id } });
      if (!inventory || !canReserve(inventory.onHandMt, inventory.reservedMt, order.quantityMt)) {
        throw new BadRequestException("Not enough unreserved stock for this order");
      }
      await tx.inventory.update({
        where: { listingId: listing.id },
        data: { reservedMt: { increment: order.quantityMt } },
      });
      await tx.supplierListing.update({
        where: { id: listing.id },
        data: { reservedMt: { increment: order.quantityMt } },
      });
      await tx.stockMovement.create({
        data: {
          listingId: listing.id,
          type: "RESERVE",
          quantityMt: order.quantityMt,
          referenceType: "SALES_ORDER",
          referenceId: order.id,
          createdById: actor.id,
          notes: "Reserved against sales order",
        },
      });
      const reference = await this.refs.next(tx, "PO");
      const created = await tx.purchaseOrder.create({
        data: {
          reference,
          salesOrderId: order.id,
          supplierCompanyId: listing.supplierCompanyId,
          offerId: order.quotation.offerId,
          listingId: listing.id,
          status: "ISSUED",
          currency: order.quotation.offer?.currency || listing.currency,
          pricePerMt: order.quotation.offer?.pricePerMt || listing.expectedPricePerMt || new Decimal(0),
          quantityMt: order.quantityMt,
          total: (order.quotation.offer?.pricePerMt || listing.expectedPricePerMt || new Decimal(0)).mul(
            order.quantityMt,
          ),
          terms: body.terms || null,
          issuedAt: new Date(),
        },
      });
      await tx.salesOrder.update({ where: { id: order.id }, data: { status: "IN_PROGRESS" } });
      return created;
    });
    await this.notify.push(
      listing.supplierCompany.users.map((user) => user.id),
      `Purchase order ${po.reference}`,
      "A purchase order has been issued to your company.",
      `/supplier/orders/${po.id}`,
    );
    await this.audit.log(actor.id, "purchase_order.issued", "purchase_order", po.id, {
      salesOrderId: order.id,
      listingId: listing.id,
    });
    return po;
  }

  async acknowledge(actor: AuthUser, id: string) {
    const po = await this.prisma.purchaseOrder.findFirst({
      where: { id, supplierCompanyId: actor.companyId ?? "none" },
    });
    if (!po || po.status !== "ISSUED") throw new BadRequestException("This purchase order cannot be acknowledged");
    const updated = await this.prisma.purchaseOrder.update({ where: { id }, data: { status: "ACKNOWLEDGED" } });
    await this.audit.log(actor.id, "purchase_order.acknowledged", "purchase_order", id);
    return updated;
  }

  async shipments() {
    return this.prisma.shipment.findMany({
      include: { salesOrder: true, purchaseOrder: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async recordShipment(
    actor: AuthUser,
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
    let purchaseOrderId = body.purchaseOrderId;
    let salesOrderId = body.salesOrderId;
    if (actor.companyType === "SUPPLIER") {
      const po = await this.prisma.purchaseOrder.findFirst({
        where: { id: purchaseOrderId, supplierCompanyId: actor.companyId ?? "none" },
      });
      if (!po) throw new NotFoundException("Purchase order not found");
      salesOrderId = po.salesOrderId;
      purchaseOrderId = po.id;
    }
    if (!salesOrderId) throw new BadRequestException("A sales order is required");
    const status = body.status || "PLANNED";
    const shipment = await this.prisma.shipment.create({
      data: {
        salesOrderId,
        purchaseOrderId: purchaseOrderId || null,
        status,
        mode: body.mode || "ROAD",
        loadingPort: body.loadingPort || null,
        destinationPort: body.destinationPort || null,
        carrier: body.carrier || null,
        trackingRef: body.trackingRef || null,
        containerRef: body.containerRef || null,
        etd: body.etd ? new Date(body.etd) : null,
        eta: body.eta ? new Date(body.eta) : null,
        dispatchedAt: status === "IN_TRANSIT" || status === "LOADED" ? new Date() : null,
        deliveredAt: status === "DELIVERED" ? new Date() : null,
        notes: body.notes || null,
      },
    });
    await this.syncOrderStatus(salesOrderId, status, purchaseOrderId ?? null, actor.id);
    await this.audit.log(actor.id, "shipment.recorded", "shipment", shipment.id, { status });
    return shipment;
  }

  async updateShipment(actor: AuthUser, id: string, status: ShipmentStatus, notes?: string) {
    const shipment = await this.prisma.shipment.findUnique({ where: { id }, include: { purchaseOrder: true } });
    if (!shipment) throw new NotFoundException("Shipment not found");
    if (actor.companyType === "SUPPLIER" && shipment.purchaseOrder?.supplierCompanyId !== actor.companyId) {
      throw new NotFoundException("Shipment not found");
    }
    const updated = await this.prisma.shipment.update({
      where: { id },
      data: {
        status,
        notes: notes ?? shipment.notes,
        dispatchedAt: status === "IN_TRANSIT" ? new Date() : shipment.dispatchedAt,
        deliveredAt: status === "DELIVERED" ? new Date() : shipment.deliveredAt,
      },
    });
    await this.syncOrderStatus(shipment.salesOrderId, status, shipment.purchaseOrderId, actor.id);
    await this.audit.log(actor.id, "shipment.updated", "shipment", id, { status });
    return updated;
  }

  private async syncOrderStatus(
    salesOrderId: string,
    status: ShipmentStatus,
    purchaseOrderId: string | null,
    actorId: string,
  ) {
    if (status === "LOADED" || status === "IN_TRANSIT") {
      await this.prisma.salesOrder.update({ where: { id: salesOrderId }, data: { status: "DISPATCHED" } });
      if (purchaseOrderId)
        await this.prisma.purchaseOrder.update({ where: { id: purchaseOrderId }, data: { status: "IN_PROGRESS" } });
    }
    if (status === "DELIVERED") {
      await this.consumeReservation(salesOrderId, purchaseOrderId, actorId);
      await this.prisma.salesOrder.update({ where: { id: salesOrderId }, data: { status: "COMPLETED" } });
      if (purchaseOrderId)
        await this.prisma.purchaseOrder.update({ where: { id: purchaseOrderId }, data: { status: "COMPLETED" } });
      const order = await this.prisma.salesOrder.findUnique({
        where: { id: salesOrderId },
        include: { buyerCompany: { include: { users: true } } },
      });
      if (order?.buyerCompany) {
        await this.notify.push(
          order.buyerCompany.users.map((user) => user.id),
          `Order ${order.reference} delivered`,
          "Dispatch has been marked delivered.",
          `/buyer/orders/${order.id}`,
        );
      }
    }
  }

  private async consumeReservation(salesOrderId: string, purchaseOrderId: string | null, actorId: string) {
    if (!purchaseOrderId) return;
    const po = await this.prisma.purchaseOrder.findUnique({ where: { id: purchaseOrderId } });
    if (!po?.listingId) return;
    const already = await this.prisma.stockMovement.findFirst({
      where: { listingId: po.listingId, type: "OUT", referenceId: po.id },
    });
    if (already) return;
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM inventory WHERE listing_id = ${po.listingId}::uuid FOR UPDATE`;
      const inventory = await tx.inventory.findUnique({ where: { listingId: po.listingId! } });
      if (!inventory) return;
      const onHand = inventory.onHandMt.sub(po.quantityMt);
      const reserved = inventory.reservedMt.sub(po.quantityMt);
      await tx.inventory.update({
        where: { listingId: po.listingId! },
        data: {
          onHandMt: onHand.lt(0) ? new Decimal(0) : onHand,
          reservedMt: reserved.lt(0) ? new Decimal(0) : reserved,
        },
      });
      await tx.supplierListing.update({
        where: { id: po.listingId! },
        data: {
          availableStockMt: onHand.lt(0) ? new Decimal(0) : onHand,
          reservedMt: reserved.lt(0) ? new Decimal(0) : reserved,
        },
      });
      await tx.stockMovement.create({
        data: {
          listingId: po.listingId!,
          type: "OUT",
          quantityMt: po.quantityMt,
          referenceType: "PURCHASE_ORDER",
          referenceId: po.id,
          createdById: actorId,
          notes: `Dispatched against ${salesOrderId}`,
        },
      });
    });
  }

  private async ownedListing(actor: AuthUser, id: string) {
    const listing = await this.prisma.supplierListing.findFirst({
      where: { id, supplierCompanyId: actor.companyId ?? "none", deletedAt: null },
    });
    if (!listing) throw new NotFoundException("Listing not found");
    return listing;
  }

  private text(value: unknown) {
    const text = String(value ?? "").trim();
    return text ? text : null;
  }

  private decimal(value: unknown) {
    if (value === undefined || value === null || value === "") return null;
    const parsed = new Decimal(String(value));
    if (parsed.isNaN()) throw new BadRequestException("Enter a valid number");
    return parsed;
  }
}
