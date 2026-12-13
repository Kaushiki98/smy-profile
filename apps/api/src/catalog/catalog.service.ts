import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { AuditService } from "../common/audit.service";
import { AuthUser } from "../common/auth-user";
import { pageOf, paged } from "../common/paging";
import { PrismaService } from "../prisma/prisma.service";
import { availableMt } from "../trading/calc";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

@Injectable()
export class CatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async products(query: { q?: string; category?: string; page?: string; pageSize?: string }, publishedOnly = true) {
    const { page, pageSize, skip } = pageOf(query);
    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      ...(publishedOnly ? { isPublished: true } : {}),
      ...(query.category ? { category: { slug: query.category } } : {}),
      ...(query.q
        ? { OR: [{ name: { contains: query.q, mode: "insensitive" } }, { summary: { contains: query.q, mode: "insensitive" } }] }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { category: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        skip,
        take: pageSize,
      }),
      this.prisma.product.count({ where }),
    ]);
    return paged(data, total, page, pageSize);
  }

  async product(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, deletedAt: null, isPublished: true },
      include: {
        category: true,
        specifications: { orderBy: { sortOrder: "asc" } },
        batches: {
          where: { deletedAt: null, publishOnWebsite: true, isDemonstration: false },
          include: { results: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!product) throw new NotFoundException("Product not found");
    const listings = await this.prisma.supplierListing.findMany({
      where: { productId: product.id, deletedAt: null, status: "APPROVED", publishOnWebsite: true, isDemonstration: false },
      include: { inventory: true },
    });
    const quantity = listings.reduce((sum, listing) => {
      const onHand = listing.inventory?.onHandMt ?? listing.availableStockMt;
      const reserved = listing.inventory?.reservedMt ?? listing.reservedMt;
      return sum.add(availableMt(onHand, reserved));
    }, availableMt(0, 0));
    const related = await this.prisma.product.findMany({
      where: { deletedAt: null, isPublished: true, id: { not: product.id }, categoryId: product.categoryId },
      take: 3,
      orderBy: { sortOrder: "asc" },
    });
    return {
      ...product,
      availability: listings.length ? { quantityMt: quantity.toString(), locations: [...new Set(listings.map((item) => item.materialLocation).filter(Boolean))] } : { quantityMt: null, locations: [] },
      related,
    };
  }

  categories() {
    return this.prisma.productCategory.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" } });
  }

  gallery() {
    return this.prisma.galleryItem.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
  }

  async publicSettings() {
    const setting = await this.prisma.siteSetting.findUnique({ where: { key: "company" } });
    return setting?.value ?? {};
  }

  async page(slug: string) {
    const page = await this.prisma.contentPage.findFirst({ where: { slug, published: true } });
    if (!page) throw new NotFoundException("Page not found");
    const settings = await this.publicSettings();
    return { ...page, legalReviewPending: Boolean((settings as { legalReviewPending?: boolean }).legalReviewPending) };
  }

  async saveProduct(actor: AuthUser, id: string | null, body: Record<string, unknown>) {
    const name = String(body.name || "").trim();
    if (name.length < 2) throw new BadRequestException("Enter a product name");
    const data = {
      name,
      slug: String(body.slug || slugify(name)),
      summary: String(body.summary || ""),
      description: String(body.description || ""),
      applications: body.applications ? String(body.applications) : null,
      imageUrl: body.imageUrl ? String(body.imageUrl) : null,
      imageAlt: body.imageAlt ? String(body.imageAlt) : null,
      categoryId: body.categoryId ? String(body.categoryId) : null,
      isPublished: Boolean(body.isPublished),
      sortOrder: Number(body.sortOrder || 0),
    };
    const product = id
      ? await this.prisma.product.update({ where: { id }, data })
      : await this.prisma.product.create({ data });
    await this.audit.log(actor.id, id ? "product.updated" : "product.created", "product", product.id);
    return product;
  }

  async archiveProduct(actor: AuthUser, id: string) {
    await this.prisma.product.update({ where: { id }, data: { deletedAt: new Date(), isPublished: false } });
    await this.audit.log(actor.id, "product.archived", "product", id);
    return { ok: true };
  }

  async saveCategory(actor: AuthUser, id: string | null, body: { name: string; description?: string; sortOrder?: number }) {
    const name = body.name?.trim();
    if (!name) throw new BadRequestException("Enter a category name");
    const data = { name, slug: slugify(name), description: body.description || null, sortOrder: Number(body.sortOrder || 0) };
    const category = id
      ? await this.prisma.productCategory.update({ where: { id }, data })
      : await this.prisma.productCategory.create({ data });
    await this.audit.log(actor.id, "category.saved", "category", category.id);
    return category;
  }

  async saveSpecification(actor: AuthUser, body: { id?: string; productId: string; parameter: string; unit?: string; notes?: string; sortOrder?: number }) {
    if (!body.parameter?.trim()) throw new BadRequestException("Enter the parameter name");
    const data = { productId: body.productId, parameter: body.parameter.trim(), unit: body.unit || null, notes: body.notes || null, sortOrder: Number(body.sortOrder || 0) };
    const spec = body.id
      ? await this.prisma.productSpecification.update({ where: { id: body.id }, data })
      : await this.prisma.productSpecification.create({ data });
    await this.audit.log(actor.id, "specification.saved", "specification", spec.id);
    return spec;
  }

  async deleteSpecification(actor: AuthUser, id: string) {
    await this.prisma.productSpecification.delete({ where: { id } });
    await this.audit.log(actor.id, "specification.deleted", "specification", id);
    return { ok: true };
  }

  async saveBatch(actor: AuthUser, body: {
    id?: string;
    productId: string;
    listingId?: string;
    batchCode: string;
    notes?: string;
    publishOnWebsite?: boolean;
    isDemonstration?: boolean;
    results?: Array<{ parameter: string; value: string; unit?: string; method?: string; laboratoryName?: string; testedAt?: string }>;
  }) {
    if (!body.batchCode?.trim()) throw new BadRequestException("Enter a batch code");
    const data = {
      productId: body.productId,
      listingId: body.listingId || null,
      batchCode: body.batchCode.trim(),
      notes: body.notes || null,
      publishOnWebsite: Boolean(body.publishOnWebsite),
      isDemonstration: Boolean(body.isDemonstration),
    };
    const batch = await this.prisma.$transaction(async (tx) => {
      const saved = body.id ? await tx.materialBatch.update({ where: { id: body.id }, data }) : await tx.materialBatch.create({ data });
      if (body.results) {
        await tx.batchTestResult.deleteMany({ where: { batchId: saved.id } });
        if (body.results.length) {
          await tx.batchTestResult.createMany({
            data: body.results.filter((item) => item.parameter && item.value).map((item) => ({
              batchId: saved.id,
              parameter: item.parameter,
              value: item.value,
              unit: item.unit || null,
              method: item.method || null,
              laboratoryName: item.laboratoryName || null,
              testedAt: item.testedAt ? new Date(item.testedAt) : null,
            })),
          });
        }
      }
      return tx.materialBatch.findUnique({ where: { id: saved.id }, include: { results: true, product: true } });
    });
    await this.audit.log(actor.id, "batch.saved", "batch", batch?.id, { publishOnWebsite: data.publishOnWebsite });
    return batch;
  }

  listBatches() {
    return this.prisma.materialBatch.findMany({
      where: { deletedAt: null },
      include: { product: true, results: true },
      orderBy: { createdAt: "desc" },
    });
  }

  listSpecifications() {
    return this.prisma.productSpecification.findMany({ include: { product: true }, orderBy: [{ product: { name: "asc" } }, { sortOrder: "asc" }] });
  }

  async saveGallery(actor: AuthUser, id: string | null, body: Record<string, unknown>) {
    const data = {
      title: String(body.title || "Mineral image"),
      caption: String(body.caption || ""),
      category: String(body.category || "raw"),
      imageUrl: String(body.imageUrl || ""),
      altText: String(body.altText || body.title || "Mineral image"),
      isRepresentative: body.isRepresentative !== false,
      sortOrder: Number(body.sortOrder || 0),
      published: body.published !== false,
    };
    if (!data.imageUrl) throw new BadRequestException("Add an image");
    const item = id ? await this.prisma.galleryItem.update({ where: { id }, data }) : await this.prisma.galleryItem.create({ data });
    await this.audit.log(actor.id, "gallery.saved", "gallery", item.id);
    return item;
  }

  async allGallery() {
    return this.prisma.galleryItem.findMany({ orderBy: { sortOrder: "asc" } });
  }
}
