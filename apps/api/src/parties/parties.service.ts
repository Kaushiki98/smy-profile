import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { AuditService } from "../common/audit.service";
import { AuthUser } from "../common/auth-user";
import { NotifyService } from "../common/notify.service";
import { pageOf, paged } from "../common/paging";
import { PrismaService } from "../prisma/prisma.service";
import { MailService } from "../integrations/mail.service";

@Injectable()
export class PartiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notify: NotifyService,
    private readonly mail: MailService,
  ) {}

  async list(type: "BUYER" | "SUPPLIER", query: { q?: string; status?: string; page?: string; pageSize?: string }) {
    const { page, pageSize, skip } = pageOf(query);
    const where = {
      type,
      deletedAt: null,
      ...(query.status ? { status: query.status as "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" } : {}),
      ...(query.q ? { legalName: { contains: query.q, mode: "insensitive" as const } } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.company.findMany({
        where,
        include: {
          addresses: true,
          buyerProfile: true,
          supplierProfile: true,
          users: { select: { id: true, email: true, fullName: true, phone: true, status: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      this.prisma.company.count({ where }),
    ]);
    return paged(data, total, page, pageSize);
  }

  async decide(
    actor: AuthUser,
    companyId: string,
    type: "BUYER" | "SUPPLIER",
    decision: "APPROVED" | "REJECTED",
    reason?: string,
  ) {
    const company = await this.prisma.company.findFirst({
      where: { id: companyId, type, deletedAt: null },
      include: { users: true },
    });
    if (!company) throw new NotFoundException("Company not found");
    if (decision === "REJECTED" && !reason?.trim()) throw new BadRequestException("Add a reason for the rejection");
    await this.prisma.company.update({
      where: { id: companyId },
      data: { status: decision, rejectionReason: decision === "REJECTED" ? reason : null, reviewedAt: new Date() },
    });
    for (const user of company.users) {
      if (user.status === "SUSPENDED") continue;
      const status = decision === "REJECTED" ? "REJECTED" : user.emailVerifiedAt ? "ACTIVE" : "PENDING_VERIFICATION";
      await this.prisma.user.update({ where: { id: user.id }, data: { status } });
      await this.mail.send(
        user.email,
        decision === "APPROVED"
          ? "Your Lakshmi Enterprises account is approved"
          : "Your Lakshmi Enterprises registration was not approved",
        decision === "APPROVED"
          ? "You can now sign in and use your portal."
          : `The registration was not approved. ${reason}`,
      );
    }
    await this.audit.log(actor.id, `company.${decision.toLowerCase()}`, "company", companyId, { reason });
    return { ok: true };
  }

  async profile(user: AuthUser) {
    if (!user.companyId) throw new NotFoundException("Profile not found");
    return this.prisma.company.findUnique({
      where: { id: user.companyId },
      include: {
        addresses: true,
        contacts: true,
        buyerProfile: true,
        supplierProfile: true,
        users: { select: { id: true, fullName: true, email: true, phone: true, status: true } },
      },
    });
  }

  async updateProfile(user: AuthUser, body: Record<string, string | undefined>) {
    if (!user.companyId) throw new NotFoundException();
    const company = await this.prisma.company.update({
      where: { id: user.companyId },
      data: {
        legalName: body.legalName,
        tradeName: body.tradeName,
        website: body.website,
        businessType: body.businessType,
        country: body.country,
      },
    });
    if (user.companyType === "SUPPLIER") {
      await this.prisma.supplierProfile.update({
        where: { companyId: user.companyId },
        data: {
          contactPerson: body.contactPerson,
          businessCategory: body.businessCategory,
          materialSourcingLocation: body.materialSourcingLocation,
          district: body.district,
        },
      });
    }
    if (body.fullName || body.phone) {
      await this.prisma.user.update({ where: { id: user.id }, data: { fullName: body.fullName, phone: body.phone } });
    }
    await this.audit.log(user.id, "profile.updated", "company", company.id);
    return this.profile(user);
  }

  async saveAddress(
    user: AuthUser,
    id: string | null,
    body: {
      label?: string;
      line1: string;
      line2?: string;
      city?: string;
      district?: string;
      state?: string;
      postalCode?: string;
      country?: string;
      isPrimary?: boolean;
    },
  ) {
    if (!user.companyId) throw new NotFoundException();
    if (!body.line1?.trim()) throw new BadRequestException("Enter the address");
    if (body.isPrimary)
      await this.prisma.address.updateMany({ where: { companyId: user.companyId }, data: { isPrimary: false } });
    const data = { ...body, line1: body.line1.trim(), companyId: user.companyId, isPrimary: Boolean(body.isPrimary) };
    return id
      ? this.prisma.address.update({ where: { id, companyId: user.companyId }, data })
      : this.prisma.address.create({ data });
  }

  async deleteAddress(user: AuthUser, id: string) {
    if (!user.companyId) throw new NotFoundException();
    await this.prisma.address.delete({ where: { id, companyId: user.companyId } });
    return { ok: true };
  }

  async saveContact(
    user: AuthUser,
    id: string | null,
    body: { name: string; email?: string; phone?: string; title?: string; isPrimary?: boolean },
  ) {
    if (!user.companyId) throw new NotFoundException();
    if (!body.name?.trim()) throw new BadRequestException("Enter a contact name");
    if (body.isPrimary)
      await this.prisma.contact.updateMany({ where: { companyId: user.companyId }, data: { isPrimary: false } });
    const data = { ...body, name: body.name.trim(), companyId: user.companyId, isPrimary: Boolean(body.isPrimary) };
    return id
      ? this.prisma.contact.update({ where: { id, companyId: user.companyId }, data })
      : this.prisma.contact.create({ data });
  }

  async deleteContact(user: AuthUser, id: string) {
    if (!user.companyId) throw new NotFoundException();
    await this.prisma.contact.delete({ where: { id, companyId: user.companyId } });
    return { ok: true };
  }

  async buyerDashboard(user: AuthUser) {
    const companyId = user.companyId || "none";
    const [activeRfqs, pendingQuotations, receivedQuotations, confirmedOrders, drafts] = await Promise.all([
      this.prisma.rfq.count({
        where: {
          buyerCompanyId: companyId,
          deletedAt: null,
          status: { in: ["SUBMITTED", "UNDER_REVIEW", "ASSIGNED", "OFFERS_RECEIVED", "QUOTED", "REVISION_REQUESTED"] },
        },
      }),
      this.prisma.quotation.count({ where: { buyerCompanyId: companyId, status: "SENT" } }),
      this.prisma.quotation.count({
        where: { buyerCompanyId: companyId, status: { in: ["SENT", "ACCEPTED", "REVISION_REQUESTED", "REJECTED"] } },
      }),
      this.prisma.salesOrder.count({
        where: { buyerCompanyId: companyId, status: { notIn: ["CANCELLED", "COMPLETED"] } },
      }),
      this.prisma.rfq.count({ where: { buyerCompanyId: companyId, status: "DRAFT", deletedAt: null } }),
    ]);
    const recent = await this.prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    });
    return {
      counts: {
        activeRfqs,
        pendingQuotations,
        receivedQuotations,
        confirmedOrders,
        pendingActions: pendingQuotations + drafts,
      },
      recent,
    };
  }

  async supplierDashboard(user: AuthUser) {
    const companyId = user.companyId || "none";
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      include: { supplierProfile: true },
    });
    const listings = await this.prisma.supplierListing.findMany({
      where: { supplierCompanyId: companyId, deletedAt: null },
      include: { inventory: true },
    });
    const stock = listings.reduce(
      (sum, listing) =>
        sum +
        Number(listing.inventory?.onHandMt ?? listing.availableStockMt) -
        Number(listing.inventory?.reservedMt ?? listing.reservedMt),
      0,
    );
    const [assignedRfqs, submittedOffers, pendingOrders, completedOrders] = await Promise.all([
      this.prisma.supplierRfqAssignment.count({
        where: { supplierCompanyId: companyId, status: { in: ["ASSIGNED", "VIEWED"] } },
      }),
      this.prisma.supplierOffer.count({
        where: { supplierCompanyId: companyId, status: { in: ["SUBMITTED", "REVISED"] } },
      }),
      this.prisma.purchaseOrder.count({
        where: { supplierCompanyId: companyId, status: { in: ["ISSUED", "ACKNOWLEDGED", "IN_PROGRESS"] } },
      }),
      this.prisma.purchaseOrder.count({ where: { supplierCompanyId: companyId, status: "COMPLETED" } }),
    ]);
    return {
      verificationStatus: company?.status ?? "PENDING",
      isDemonstration: company?.isDemonstration ?? false,
      counts: {
        materials: listings.length,
        availableStockMt: stock.toFixed(3),
        assignedRfqs,
        submittedOffers,
        pendingOrders,
        completedOrders,
      },
    };
  }
}
