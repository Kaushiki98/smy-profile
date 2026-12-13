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
import { EnquiryType, Prisma } from "@prisma/client";
import { memoryStorage } from "multer";
import { AllowPending, AnyPermissions, CurrentUser, Permissions, Public } from "../common/decorators";
import { AuthUser } from "../common/auth-user";
import { DocumentsService } from "./documents.service";
import { PlatformService } from "./platform.service";

@ApiTags("platform")
@Controller()
export class PlatformController {
  constructor(
    private readonly platform: PlatformService,
    private readonly documents: DocumentsService,
  ) {}

  @Public()
  @Post("enquiries")
  enquiry(
    @Body()
    body: {
      type?: EnquiryType;
      name: string;
      email: string;
      phone?: string;
      company?: string;
      country?: string;
      message: string;
    },
  ) {
    return this.platform.createEnquiry(body);
  }

  @Permissions("dashboard.view")
  @Get("admin/analytics")
  analytics() {
    return this.platform.analytics();
  }

  @Permissions("crm.manage")
  @Get("admin/enquiries")
  enquiries() {
    return this.platform.enquiries();
  }

  @Permissions("crm.manage")
  @Patch("admin/enquiries/:id")
  updateEnquiry(@Param("id") id: string, @Body() body: { status: "NEW" | "IN_PROGRESS" | "CLOSED" }) {
    return this.platform.updateEnquiry(id, body.status);
  }

  @Permissions("crm.manage")
  @Get("admin/crm")
  crm() {
    return this.platform.crm();
  }

  @Permissions("crm.manage")
  @Post("admin/crm")
  saveCrm(
    @CurrentUser() user: AuthUser,
    @Body()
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
    return this.platform.saveCrm(user, body);
  }

  @Permissions("settings.manage")
  @Get("admin/settings")
  settings() {
    return this.platform.settings();
  }

  @Permissions("settings.manage")
  @Patch("admin/settings")
  updateSettings(@CurrentUser() user: AuthUser, @Body() body: Prisma.InputJsonValue) {
    return this.platform.updateSettings(user, body);
  }

  @Permissions("settings.manage")
  @Get("admin/pages")
  pages() {
    return this.platform.pages();
  }

  @Permissions("settings.manage")
  @Patch("admin/pages/:slug")
  savePageReal(
    @CurrentUser() user: AuthUser,
    @Param("slug") slug: string,
    @Body() body: { title: string; summary?: string; body: string; published?: boolean },
  ) {
    return this.platform.savePage(user, slug, body);
  }

  @Permissions("users.manage")
  @Get("admin/users")
  users() {
    return this.platform.users();
  }

  @Permissions("users.manage")
  @Post("admin/users")
  createUser(
    @CurrentUser() user: AuthUser,
    @Body()
    body: { email: string; fullName: string; password?: string; roleIds: string[]; status?: "ACTIVE" | "SUSPENDED" },
  ) {
    return this.platform.saveUser(user, body);
  }

  @Permissions("users.manage")
  @Patch("admin/users/:id")
  updateUser(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body()
    body: { email: string; fullName: string; password?: string; roleIds: string[]; status?: "ACTIVE" | "SUSPENDED" },
  ) {
    return this.platform.saveUser(user, { ...body, id });
  }

  @Permissions("roles.manage")
  @Get("admin/roles")
  roles() {
    return this.platform.roles();
  }

  @Permissions("roles.manage")
  @Get("admin/permissions")
  permissions() {
    return this.platform.permissions();
  }

  @Permissions("roles.manage")
  @Post("admin/roles")
  createRole(
    @CurrentUser() user: AuthUser,
    @Body() body: { name: string; description?: string; permissionIds: string[] },
  ) {
    return this.platform.saveRole(user, body);
  }

  @Permissions("roles.manage")
  @Patch("admin/roles/:id")
  updateRole(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body() body: { name: string; description?: string; permissionIds: string[] },
  ) {
    return this.platform.saveRole(user, { ...body, id });
  }

  @Get("notifications")
  notifications(@CurrentUser() user: AuthUser) {
    return this.platform.notifications(user.id);
  }

  @Post("notifications/:id/read")
  read(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.platform.readNotification(user.id, id);
  }

  @Permissions("dashboard.view")
  @Get("admin/audit")
  audit() {
    return this.platform.auditLogs();
  }

  @Permissions("orders.manage")
  @Get("admin/payments")
  payments() {
    return this.platform.payments();
  }

  @Permissions("orders.manage")
  @Post("admin/payments")
  payment(
    @CurrentUser() user: AuthUser,
    @Body()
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
    return this.platform.recordPayment(user, body);
  }

  @Permissions("reports.export")
  @Get("admin/reports/export")
  async export(@Query("type") type: string) {
    const csv = await this.platform.exportCsv(type || "rfqs");
    return new StreamableFile(Buffer.from(csv), {
      type: "text/csv; charset=utf-8",
      disposition: `attachment; filename="${type || "rfqs"}.csv"`,
    });
  }

  @Permissions("documents.manage")
  @Post("admin/orders/:id/invoice")
  invoice(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.platform.invoice(user, id);
  }

  @Public()
  @Get("documents/shared/:id")
  async sharedDownload(@Param("id") id: string) {
    const { document, file } = await this.documents.openShared(id);
    if (file.redirect) return { url: file.redirect };
    return new StreamableFile(file.buffer ?? Buffer.alloc(0), {
      type: file.mimeType,
      disposition: `attachment; filename="${encodeURIComponent(document.fileName)}"`,
    });
  }

  @AnyPermissions("buyer.portal", "supplier.portal", "documents.manage")
  @Get("documents")
  documentsList(
    @CurrentUser() user: AuthUser,
    @Query("relatedType") relatedType?: string,
    @Query("relatedId") relatedId?: string,
  ) {
    return this.documents.list(user, relatedType, relatedId);
  }

  @AllowPending()
  @AnyPermissions("buyer.portal", "supplier.portal", "documents.manage")
  @Get("documents/:id/download")
  async download(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    const { document, file } = await this.documents.open(user, id);
    if (file.redirect) return { url: file.redirect };
    return new StreamableFile(file.buffer ?? Buffer.alloc(0), {
      type: file.mimeType,
      disposition: `attachment; filename="${encodeURIComponent(document.fileName)}"`,
    });
  }

  @AllowPending()
  @Permissions("supplier.portal")
  @Post("supplier/verification")
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } }))
  verification(@CurrentUser() user: AuthUser, @UploadedFile() file: Express.Multer.File) {
    return this.documents.save({
      actor: user,
      file,
      category: "VERIFICATION",
      visibility: "SUPPLIER",
      relatedType: "COMPANY",
      relatedId: user.companyId || user.id,
      supplierCompanyId: user.companyId,
      ownerCompanyId: user.companyId,
    });
  }

  @Permissions("documents.manage")
  @Post("admin/documents")
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } }))
  adminUpload(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      category?:
        | "TECHNICAL_REPORT"
        | "INVOICE"
        | "PROFORMA"
        | "PACKING_LIST"
        | "CERTIFICATE_OF_ANALYSIS"
        | "CERTIFICATE_OF_ORIGIN"
        | "LABORATORY_REPORT"
        | "BILL_OF_LADING"
        | "COMMERCIAL_INVOICE"
        | "SHIPPING"
        | "SDS"
        | "OTHER";
      visibility?: "ADMIN" | "BUYER" | "SUPPLIER" | "SHARED";
      relatedType: string;
      relatedId: string;
      buyerCompanyId?: string;
      supplierCompanyId?: string;
    },
  ) {
    return this.documents.save({
      actor: user,
      file,
      category: body.category || "OTHER",
      visibility: body.visibility || "ADMIN",
      relatedType: body.relatedType,
      relatedId: body.relatedId,
      buyerCompanyId: body.buyerCompanyId,
      supplierCompanyId: body.supplierCompanyId,
    });
  }
}
