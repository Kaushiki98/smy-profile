import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { DocumentCategory, DocumentVisibility } from "@prisma/client";
import { AuthUser } from "../common/auth-user";
import { StorageService } from "../integrations/storage.service";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async save(input: {
    actor: AuthUser | null;
    file: Express.Multer.File;
    category: DocumentCategory;
    visibility: DocumentVisibility;
    relatedType: string;
    relatedId: string;
    ownerCompanyId?: string | null;
    buyerCompanyId?: string | null;
    supplierCompanyId?: string | null;
    kind?: "image" | "document";
  }) {
    const stored = await this.storage.save(
      input.file,
      input.visibility === "ADMIN"
        ? "private"
        : input.kind === "image" && input.visibility === "SHARED"
          ? "public"
          : "private",
      input.kind || "document",
    );
    return this.prisma.document.create({
      data: {
        ownerCompanyId: input.ownerCompanyId ?? input.actor?.companyId ?? null,
        buyerCompanyId: input.buyerCompanyId ?? null,
        supplierCompanyId: input.supplierCompanyId ?? null,
        relatedType: input.relatedType,
        relatedId: input.relatedId,
        category: input.category,
        visibility: input.visibility,
        fileName: stored.fileName,
        storageKey: stored.key,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
        uploadedById: input.actor?.id ?? null,
      },
    });
  }

  async list(actor: AuthUser, relatedType?: string, relatedId?: string) {
    const staff = actor.permissions.includes("documents.manage") || actor.roles.includes("SUPER_ADMIN");
    return this.prisma.document.findMany({
      where: {
        ...(relatedType ? { relatedType } : {}),
        ...(relatedId ? { relatedId } : {}),
        ...(staff
          ? {}
          : actor.companyType === "BUYER"
            ? {
                OR: [{ buyerCompanyId: actor.companyId }, { ownerCompanyId: actor.companyId }],
                visibility: { in: ["BUYER", "SHARED"] },
              }
            : {
                OR: [
                  { ownerCompanyId: actor.companyId },
                  { supplierCompanyId: actor.companyId, visibility: { in: ["SUPPLIER", "SHARED"] } },
                ],
              }),
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async openShared(id: string) {
    const document = await this.prisma.document.findUnique({ where: { id } });
    if (!document || document.visibility !== "SHARED") throw new NotFoundException("Document not found");
    if (!["PRODUCT", "BATCH"].includes(document.relatedType)) throw new NotFoundException("Document not found");
    const file = await this.storage.read(document.storageKey);
    return { document, file };
  }

  async open(actor: AuthUser, id: string) {
    const document = await this.prisma.document.findUnique({ where: { id } });
    if (!document) throw new NotFoundException("Document not found");
    const staff = actor.permissions.includes("documents.manage") || actor.roles.includes("SUPER_ADMIN");
    const buyer =
      actor.companyType === "BUYER" &&
      (document.buyerCompanyId === actor.companyId || document.ownerCompanyId === actor.companyId) &&
      ["BUYER", "SHARED"].includes(document.visibility);
    const supplier =
      actor.companyType === "SUPPLIER" &&
      (document.supplierCompanyId === actor.companyId || document.ownerCompanyId === actor.companyId);
    if (!staff && !buyer && !supplier) throw new ForbiddenException("You cannot download this document");
    const file = await this.storage.read(document.storageKey);
    return { document, file };
  }
}
