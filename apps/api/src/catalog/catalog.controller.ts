import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CurrentUser, Permissions, Public } from "../common/decorators";
import { AuthUser } from "../common/auth-user";
import { CatalogService } from "./catalog.service";

@ApiTags("catalog")
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Public()
  @Get("products")
  products(@Query() query: { q?: string; category?: string; page?: string; pageSize?: string }) {
    return this.catalog.products(query, true);
  }

  @Public()
  @Get("products/:slug")
  product(@Param("slug") slug: string) {
    return this.catalog.product(slug);
  }

  @Public()
  @Get("categories")
  categories() {
    return this.catalog.categories();
  }

  @Public()
  @Get("gallery")
  gallery() {
    return this.catalog.gallery();
  }

  @Public()
  @Get("settings/public")
  settings() {
    return this.catalog.publicSettings();
  }

  @Public()
  @Get("pages/:slug")
  page(@Param("slug") slug: string) {
    return this.catalog.page(slug);
  }

  @Permissions("products.manage")
  @Get("admin/products")
  adminProducts(@Query() query: { q?: string; category?: string; page?: string; pageSize?: string }) {
    return this.catalog.products(query, false);
  }

  @Permissions("products.manage")
  @Post("admin/products")
  createProduct(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.catalog.saveProduct(user, null, body);
  }

  @Permissions("products.manage")
  @Patch("admin/products/:id")
  updateProduct(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: Record<string, unknown>) {
    return this.catalog.saveProduct(user, id, body);
  }

  @Permissions("products.manage")
  @Delete("admin/products/:id")
  archiveProduct(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.catalog.archiveProduct(user, id);
  }

  @Permissions("products.manage")
  @Get("admin/categories")
  adminCategories() {
    return this.catalog.categories();
  }

  @Permissions("products.manage")
  @Post("admin/categories")
  createCategory(
    @CurrentUser() user: AuthUser,
    @Body() body: { name: string; description?: string; sortOrder?: number },
  ) {
    return this.catalog.saveCategory(user, null, body);
  }

  @Permissions("products.manage")
  @Patch("admin/categories/:id")
  updateCategory(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body() body: { name: string; description?: string; sortOrder?: number },
  ) {
    return this.catalog.saveCategory(user, id, body);
  }

  @Permissions("products.manage")
  @Get("admin/grades")
  grades() {
    return this.catalog.listGrades();
  }

  @Permissions("products.manage")
  @Post("admin/grades")
  createGrade(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.catalog.saveGrade(user, null, body);
  }

  @Permissions("products.manage")
  @Patch("admin/grades/:id")
  updateGrade(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: Record<string, unknown>) {
    return this.catalog.saveGrade(user, id, body);
  }

  @Permissions("products.manage")
  @Delete("admin/grades/:id")
  archiveGrade(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.catalog.archiveGrade(user, id);
  }

  @Permissions("specifications.manage")
  @Get("admin/specifications")
  specifications() {
    return this.catalog.listSpecifications();
  }

  @Permissions("specifications.manage")
  @Post("admin/specifications")
  saveSpecification(
    @CurrentUser() user: AuthUser,
    @Body()
    body: { id?: string; productId: string; parameter: string; unit?: string; notes?: string; sortOrder?: number },
  ) {
    return this.catalog.saveSpecification(user, body);
  }

  @Permissions("specifications.manage")
  @Delete("admin/specifications/:id")
  deleteSpecification(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.catalog.deleteSpecification(user, id);
  }

  @Permissions("specifications.manage")
  @Get("admin/batches")
  batches() {
    return this.catalog.listBatches();
  }

  @Permissions("specifications.manage")
  @Post("admin/batches")
  saveBatch(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      id?: string;
      productId: string;
      listingId?: string;
      batchCode: string;
      notes?: string;
      publishOnWebsite?: boolean;
      isDemonstration?: boolean;
      results?: Array<{
        parameter: string;
        value: string;
        unit?: string;
        method?: string;
        laboratoryName?: string;
        testedAt?: string;
      }>;
    },
  ) {
    return this.catalog.saveBatch(user, body);
  }

  @Permissions("products.manage")
  @Get("admin/gallery")
  adminGallery() {
    return this.catalog.allGallery();
  }

  @Permissions("products.manage")
  @Post("admin/gallery")
  createGallery(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.catalog.saveGallery(user, null, body);
  }

  @Permissions("products.manage")
  @Patch("admin/gallery/:id")
  updateGallery(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: Record<string, unknown>) {
    return this.catalog.saveGallery(user, id, body);
  }
}
