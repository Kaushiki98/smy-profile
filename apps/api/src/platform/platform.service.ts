import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { EnquiryType, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { AuditService } from "../common/audit.service";
import { AuthUser } from "../common/auth-user";
import { STAFF_ROLES } from "../common/constants";
import { NotifyService } from "../common/notify.service";
import { PrismaService } from "../prisma/prisma.service";
import { PdfService } from "../integrations/pdf.service";
import { DocumentsService } from "./documents.service";

@Injectable()
export class PlatformService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notify: NotifyService,
    private readonly pdf: PdfService,
    private readonly documents: DocumentsService,
  ) {}

  async analytics() {
    const [
      buyers,
      suppliers,
      pendingSuppliers,
      products,
      openRfqs,
      offers,
      quotations,
      activeOrders,
      completedOrders,
      pendingDispatches,
      demo,
    ] = await Promise.all([
      this.prisma.company.count({ where: { type: "BUYER", deletedAt: null } }),
      this.prisma.company.count({ where: { type: "SUPPLIER", deletedAt: null } }),
      this.prisma.company.count({ where: { type: "SUPPLIER", status: "PENDING", deletedAt: null } }),
      this.prisma.product.count({ where: { deletedAt: null } }),
      this.prisma.rfq.count({
        where: {
          deletedAt: null,
          status: { in: ["SUBMITTED", "UNDER_REVIEW", "ASSIGNED", "OFFERS_RECEIVED", "QUOTED", "REVISION_REQUESTED"] },
        },
      }),
      this.prisma.supplierOffer.count({ where: { status: { in: ["SUBMITTED", "REVISED"] } } }),
      this.prisma.quotation.count({ where: { status: "SENT" } }),
      this.prisma.salesOrder.count({ where: { status: { notIn: ["CANCELLED", "COMPLETED"] } } }),
      this.prisma.salesOrder.count({ where: { status: "COMPLETED" } }),
      this.prisma.salesOrder.count({ where: { status: { in: ["CONFIRMED", "IN_PROGRESS"] } } }),
      this.prisma.company.count({ where: { isDemonstration: true } }),
    ]);
    const [monthlyRfqs, orderStatus, demand, sales, supplierPerformance] = await Promise.all([
      this.prisma.$queryRaw<Array<{ month: string; count: number }>>`
        SELECT to_char(date_trunc('month', created_at), 'YYYY-MM') AS month, count(*)::int AS count
        FROM rfqs WHERE deleted_at IS NULL GROUP BY 1 ORDER BY 1`,
      this.prisma.salesOrder.groupBy({ by: ["status"], _count: { _all: true } }),
      this.prisma.$queryRaw<Array<{ name: string; quantity: string }>>`
        SELECT p.name, COALESCE(SUM(ri.quantity_mt), 0)::text AS quantity
        FROM rfq_items ri JOIN products p ON p.id = ri.product_id
        JOIN rfqs r ON r.id = ri.rfq_id
        WHERE r.deleted_at IS NULL AND r.status <> 'DRAFT'
        GROUP BY p.name ORDER BY SUM(ri.quantity_mt) DESC`,
      this.prisma.$queryRaw<Array<{ month: string; currency: string; total: string }>>`
        SELECT to_char(date_trunc('month', created_at), 'YYYY-MM') AS month, currency, COALESCE(SUM(selling_total), 0)::text AS total
        FROM orders WHERE status <> 'CANCELLED' GROUP BY 1, 2 ORDER BY 1`,
      this.prisma.$queryRaw<Array<{ supplier: string; offers: number; accepted: number; completed: number }>>`
        SELECT c.legal_name AS supplier,
          count(DISTINCT o.id)::int AS offers,
          count(DISTINCT o.id) FILTER (WHERE o.status = 'ACCEPTED')::int AS accepted,
          count(DISTINCT po.id) FILTER (WHERE po.status = 'COMPLETED')::int AS completed
        FROM companies c
        LEFT JOIN supplier_offers o ON o.supplier_company_id = c.id
        LEFT JOIN purchase_orders po ON po.supplier_company_id = c.id
        WHERE c.type = 'SUPPLIER' AND c.deleted_at IS NULL
        GROUP BY c.legal_name ORDER BY offers DESC`,
    ]);
    const rfqTotal = await this.prisma.rfq.count({ where: { deletedAt: null, status: { not: "DRAFT" } } });
    const orderTotal = await this.prisma.salesOrder.count();
    return {
      includesDemonstrationData: demo > 0,
      counts: {
        buyers,
        suppliers,
        pendingSuppliers,
        products,
        openRfqs,
        offers,
        quotations,
        activeOrders,
        completedOrders,
        pendingDispatches,
      },
      charts: {
        monthlyRfqs,
        orderStatus: orderStatus.map((row) => ({ status: row.status, count: row._count._all })),
        demand,
        sales,
        supplierPerformance,
        conversion: {
          rfqs: rfqTotal,
          orders: orderTotal,
          rate: rfqTotal ? Number((orderTotal / rfqTotal).toFixed(4)) : 0,
        },
      },
    };
  }

  async createEnquiry(body: {
    type?: EnquiryType;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    country?: string;
    message: string;
  }) {
    if (!body.name?.trim() || !body.email?.trim() || !body.message?.trim())
      throw new BadRequestException("Name, email and message are required");
    const enquiry = await this.prisma.enquiry.create({
      data: {
        type: body.type || "CONTACT",
        name: body.name.trim(),
        email: body.email.toLowerCase(),
        phone: body.phone,
        company: body.company,
        country: body.country,
        message: body.message.trim(),
      },
    });
    await this.notify.staff(
      "New website enquiry",
      `${enquiry.name} (${enquiry.email}) sent a ${enquiry.type.toLowerCase()} enquiry.`,
      "/admin/crm",
    );
    return { id: enquiry.id };
  }

  enquiries() {
    return this.prisma.enquiry.findMany({ orderBy: { createdAt: "desc" } });
  }

  async updateEnquiry(id: string, status: "NEW" | "IN_PROGRESS" | "CLOSED") {
    return this.prisma.enquiry.update({ where: { id }, data: { status } });
  }

  crm() {
    return this.prisma.crmActivity.findMany({ include: { company: true, rfq: true }, orderBy: { createdAt: "desc" } });
  }

  async saveCrm(
    actor: AuthUser,
    body: {
      id?: string;
      companyId?: string;
      rfqId?: string;
      type: "NOTE" | "CALL" | "EMAIL" | "FOLLOW_UP" | "MEETING";
      subject: string;
      body?: string;
      dueAt?: string;
      completed?: boolean;
    },
  ) {
    if (!body.subject?.trim()) throw new BadRequestException("Enter a subject");
    const data = {
      companyId: body.companyId || null,
      rfqId: body.rfqId || null,
      type: body.type,
      subject: body.subject.trim(),
      body: body.body || null,
      dueAt: body.dueAt ? new Date(body.dueAt) : null,
      completedAt: body.completed ? new Date() : null,
      createdById: actor.id,
    };
    const activity = body.id
      ? await this.prisma.crmActivity.update({ where: { id: body.id }, data })
      : await this.prisma.crmActivity.create({ data });
    await this.audit.log(actor.id, "crm.saved", "crm", activity.id);
    return activity;
  }

  async settings() {
    const row = await this.prisma.siteSetting.findUnique({ where: { key: "company" } });
    return row?.value ?? {};
  }

  async updateSettings(actor: AuthUser, value: Prisma.InputJsonValue) {
    const saved = await this.prisma.siteSetting.upsert({
      where: { key: "company" },
      create: { key: "company", value },
      update: { value },
    });
    await this.audit.log(actor.id, "settings.updated", "settings", "company");
    return saved.value;
  }

  pages() {
    return this.prisma.contentPage.findMany({ orderBy: { title: "asc" } });
  }

  async savePage(
    actor: AuthUser,
    slug: string,
    body: { title: string; summary?: string; body: string; published?: boolean },
  ) {
    const page = await this.prisma.contentPage.upsert({
      where: { slug },
      create: { slug, title: body.title, summary: body.summary, body: body.body, published: Boolean(body.published) },
      update: { title: body.title, summary: body.summary, body: body.body, published: body.published !== false },
    });
    await this.audit.log(actor.id, "page.saved", "page", page.id);
    return page;
  }

  users() {
    return this.prisma.user.findMany({
      where: { deletedAt: null, roles: { some: { role: { name: { in: [...STAFF_ROLES] } } } } },
      include: { roles: { include: { role: true } } },
      orderBy: { createdAt: "asc" },
    });
  }

  async saveUser(
    actor: AuthUser,
    body: {
      id?: string;
      email: string;
      fullName: string;
      password?: string;
      roleIds: string[];
      status?: "ACTIVE" | "SUSPENDED";
    },
  ) {
    const roles = await this.prisma.role.findMany({ where: { id: { in: body.roleIds } } });
    if (!roles.length) throw new BadRequestException("Choose a role");
    if (roles.some((role) => role.name === "BUYER" || role.name === "SUPPLIER"))
      throw new BadRequestException("Portal roles are assigned through registration");
    if (roles.some((role) => role.name === "SUPER_ADMIN") && !actor.roles.includes("SUPER_ADMIN")) {
      throw new ForbiddenException("Only a super administrator can assign that role");
    }
    if (body.id) {
      const existing = await this.prisma.user.findUnique({
        where: { id: body.id },
        include: { roles: { include: { role: true } } },
      });
      if (!existing) throw new NotFoundException("User not found");
      if (existing.roles.some((item) => item.role.name === "SUPER_ADMIN") && !actor.roles.includes("SUPER_ADMIN")) {
        throw new ForbiddenException("Only a super administrator can edit that account");
      }
      await this.prisma.userRole.deleteMany({ where: { userId: body.id } });
      await this.prisma.userRole.createMany({ data: roles.map((role) => ({ userId: body.id!, roleId: role.id })) });
      return this.prisma.user.update({
        where: { id: body.id },
        data: {
          fullName: body.fullName,
          status: body.status,
          ...(body.password
            ? { passwordHash: await bcrypt.hash(body.password, 12), tokenVersion: { increment: 1 } }
            : {}),
        },
        include: { roles: { include: { role: true } } },
      });
    }
    const password = body.password || "";
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{10,}$/.test(password))
      throw new BadRequestException(
        "Set a password of at least 10 characters with upper case, lower case and a number",
      );
    const user = await this.prisma.user.create({
      data: {
        email: body.email.toLowerCase(),
        fullName: body.fullName,
        passwordHash: await bcrypt.hash(password, 12),
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
        roles: { create: roles.map((role) => ({ roleId: role.id })) },
      },
      include: { roles: { include: { role: true } } },
    });
    await this.audit.log(actor.id, "user.created", "user", user.id);
    return user;
  }

  roles() {
    return this.prisma.role.findMany({
      include: { permissions: { include: { permission: true } } },
      orderBy: { name: "asc" },
    });
  }

  permissions() {
    return this.prisma.permission.findMany({ orderBy: { key: "asc" } });
  }

  async saveRole(actor: AuthUser, body: { id?: string; name: string; description?: string; permissionIds: string[] }) {
    if (!actor.roles.includes("SUPER_ADMIN") && !actor.permissions.includes("roles.manage"))
      throw new ForbiddenException();
    const name = body.name.trim().toUpperCase().replace(/\s+/g, "_");
    if (name === "SUPER_ADMIN" && !actor.roles.includes("SUPER_ADMIN"))
      throw new ForbiddenException("That role cannot be edited");
    const role = body.id
      ? await this.prisma.role.update({ where: { id: body.id }, data: { description: body.description } })
      : await this.prisma.role.create({ data: { name, description: body.description, isSystem: false } });
    if (role.name !== "SUPER_ADMIN") {
      await this.prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
      await this.prisma.rolePermission.createMany({
        data: body.permissionIds.map((permissionId) => ({ roleId: role.id, permissionId })),
      });
    } else {
      const all = await this.prisma.permission.findMany();
      await this.prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
      await this.prisma.rolePermission.createMany({
        data: all.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
      });
    }
    await this.audit.log(actor.id, "role.saved", "role", role.id);
    return this.prisma.role.findUnique({
      where: { id: role.id },
      include: { permissions: { include: { permission: true } } },
    });
  }

  notifications(userId: string) {
    return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 30 });
  }

  async readNotification(userId: string, id: string) {
    await this.prisma.notification.updateMany({ where: { id, userId }, data: { readAt: new Date() } });
    return { ok: true };
  }

  auditLogs() {
    return this.prisma.auditLog.findMany({
      include: { actor: { select: { fullName: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }

  async recordPayment(
    actor: AuthUser,
    body: {
      salesOrderId?: string;
      purchaseOrderId?: string;
      direction: "RECEIVABLE" | "PAYABLE";
      amount: string;
      currency: string;
      status?: "PENDING" | "PARTIAL" | "RECEIVED" | "PAID";
      reference?: string;
      notes?: string;
    },
  ) {
    const payment = await this.prisma.payment.create({
      data: {
        salesOrderId: body.salesOrderId || null,
        purchaseOrderId: body.purchaseOrderId || null,
        direction: body.direction,
        amount: body.amount,
        currency: body.currency.toUpperCase(),
        status: body.status || "PENDING",
        reference: body.reference,
        notes: body.notes,
        paidAt: body.status === "RECEIVED" || body.status === "PAID" ? new Date() : null,
      },
    });
    await this.audit.log(actor.id, "payment.recorded", "payment", payment.id);
    return payment;
  }

  payments() {
    return this.prisma.payment.findMany({ orderBy: { createdAt: "desc" } });
  }

  async exportCsv(type: string) {
    if (type === "rfqs") {
      const rows = await this.prisma.rfq.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });
      return this.csv(
        rows.map((row) => [
          row.reference,
          row.status,
          row.companyName,
          row.email,
          row.country || "",
          row.quantityMt.toString(),
          row.createdAt.toISOString(),
        ]),
        ["reference", "status", "company", "email", "country", "quantity_mt", "created_at"],
      );
    }
    if (type === "orders") {
      const rows = await this.prisma.salesOrder.findMany({ orderBy: { createdAt: "desc" } });
      return this.csv(
        rows.map((row) => [
          row.reference,
          row.status,
          row.productName,
          row.quantityMt.toString(),
          row.currency,
          row.sellingTotal.toString(),
        ]),
        ["reference", "status", "product", "quantity_mt", "currency", "total"],
      );
    }
    if (type === "offers") {
      const rows = await this.prisma.supplierOffer.findMany({ include: { supplierCompany: true, rfq: true } });
      return this.csv(
        rows.map((row) => [
          row.rfq.reference,
          row.supplierCompany.legalName,
          row.status,
          row.currency,
          row.pricePerMt.toString(),
          row.quantityMt.toString(),
        ]),
        ["rfq", "supplier", "status", "currency", "price_per_mt", "quantity_mt"],
      );
    }
    throw new BadRequestException("Choose rfqs, orders or offers");
  }

  async invoice(actor: AuthUser, orderId: string) {
    const order = await this.prisma.salesOrder.findUnique({ where: { id: orderId }, include: { buyerCompany: true } });
    if (!order) throw new NotFoundException("Order not found");
    const bytes = await this.pdf.invoice({
      reference: `${order.reference}-INV`,
      orderReference: order.reference,
      buyerName: order.buyerCompany?.legalName || "Buyer",
      productName: order.productName,
      quantityMt: order.quantityMt.toString(),
      currency: order.currency,
      total: order.sellingTotal.toString(),
      incoterm: order.incoterm,
    });
    const file = {
      buffer: bytes,
      mimetype: "application/pdf",
      size: bytes.length,
      originalname: `${order.reference}-invoice-draft.pdf`,
    } as Express.Multer.File;
    const document = await this.documents.save({
      actor,
      file,
      category: "COMMERCIAL_INVOICE",
      visibility: "BUYER",
      relatedType: "ORDER",
      relatedId: order.id,
      buyerCompanyId: order.buyerCompanyId,
      kind: "document",
    });
    await this.audit.log(actor.id, "invoice.generated", "order", order.id);
    return document;
  }

  private csv(rows: string[][], headers: string[]) {
    const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
    return [headers.join(","), ...rows.map((row) => row.map(escape).join(","))].join("\n");
  }
}
