import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { AllowPending, AnyPermissions, CurrentUser, Permissions } from "../common/decorators";
import { AuthUser } from "../common/auth-user";
import { PartiesService } from "./parties.service";

@ApiTags("parties")
@Controller()
export class PartiesController {
  constructor(private readonly parties: PartiesService) {}

  @Permissions("buyers.read")
  @Get("admin/buyers")
  buyers(@Query() query: { q?: string; status?: string; page?: string; pageSize?: string }) {
    return this.parties.list("BUYER", query);
  }

  @Permissions("suppliers.read")
  @Get("admin/suppliers")
  suppliers(@Query() query: { q?: string; status?: string; page?: string; pageSize?: string }) {
    return this.parties.list("SUPPLIER", query);
  }

  @Permissions("buyers.approve")
  @Post("admin/buyers/:id/approve")
  approveBuyer(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.parties.decide(user, id, "BUYER", "APPROVED");
  }

  @Permissions("buyers.approve")
  @Post("admin/buyers/:id/reject")
  rejectBuyer(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { reason?: string }) {
    return this.parties.decide(user, id, "BUYER", "REJECTED", body.reason);
  }

  @Permissions("suppliers.approve")
  @Post("admin/suppliers/:id/approve")
  approveSupplier(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.parties.decide(user, id, "SUPPLIER", "APPROVED");
  }

  @Permissions("suppliers.approve")
  @Post("admin/suppliers/:id/reject")
  rejectSupplier(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: { reason?: string }) {
    return this.parties.decide(user, id, "SUPPLIER", "REJECTED", body.reason);
  }

  @AllowPending()
  @Permissions("buyer.portal")
  @Get("buyer/dashboard")
  buyerDashboard(@CurrentUser() user: AuthUser) {
    return this.parties.buyerDashboard(user);
  }

  @AllowPending()
  @Permissions("supplier.portal")
  @Get("supplier/dashboard")
  supplierDashboard(@CurrentUser() user: AuthUser) {
    return this.parties.supplierDashboard(user);
  }

  @AllowPending()
  @AnyPermissions("buyer.portal", "supplier.portal")
  @Get("portal/profile")
  profile(@CurrentUser() user: AuthUser) {
    return this.parties.profile(user);
  }

  @AllowPending()
  @AnyPermissions("buyer.portal", "supplier.portal")
  @Patch("portal/profile")
  updateProfile(@CurrentUser() user: AuthUser, @Body() body: Record<string, string>) {
    return this.parties.updateProfile(user, body);
  }

  @AnyPermissions("buyer.portal", "supplier.portal")
  @Post("portal/addresses")
  createAddress(
    @CurrentUser() user: AuthUser,
    @Body()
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
    return this.parties.saveAddress(user, null, body);
  }

  @AnyPermissions("buyer.portal", "supplier.portal")
  @Patch("portal/addresses/:id")
  updateAddress(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body()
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
    return this.parties.saveAddress(user, id, body);
  }

  @AnyPermissions("buyer.portal", "supplier.portal")
  @Delete("portal/addresses/:id")
  deleteAddress(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.parties.deleteAddress(user, id);
  }

  @AnyPermissions("buyer.portal", "supplier.portal")
  @Post("portal/contacts")
  createContact(
    @CurrentUser() user: AuthUser,
    @Body() body: { name: string; email?: string; phone?: string; title?: string; isPrimary?: boolean },
  ) {
    return this.parties.saveContact(user, null, body);
  }

  @AnyPermissions("buyer.portal", "supplier.portal")
  @Patch("portal/contacts/:id")
  updateContact(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body() body: { name: string; email?: string; phone?: string; title?: string; isPrimary?: boolean },
  ) {
    return this.parties.saveContact(user, id, body);
  }

  @AnyPermissions("buyer.portal", "supplier.portal")
  @Delete("portal/contacts/:id")
  deleteContact(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.parties.deleteContact(user, id);
  }
}
