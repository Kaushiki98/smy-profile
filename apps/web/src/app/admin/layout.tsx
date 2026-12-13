"use client";

import { PortalShell } from "@/components/portal/shell";

const links: Array<[string, string]> = [
  ["/admin", "Dashboard"],
  ["/admin/buyers", "Buyers"],
  ["/admin/suppliers", "Suppliers"],
  ["/admin/products", "Products"],
  ["/admin/grades", "Mesh grades"],
  ["/admin/categories", "Categories"],
  ["/admin/specifications", "Specifications"],
  ["/admin/batches", "Material batches"],
  ["/admin/inventory", "Inventory"],
  ["/admin/rfqs", "RFQs"],
  ["/admin/assignments", "Supplier assignments"],
  ["/admin/offers", "Supplier offers"],
  ["/admin/quotations", "Quotations"],
  ["/admin/orders", "Sales orders"],
  ["/admin/purchase-orders", "Purchase orders"],
  ["/admin/shipments", "Shipments"],
  ["/admin/documents", "Documents"],
  ["/admin/crm", "CRM"],
  ["/admin/reports", "Reports"],
  ["/admin/users", "Users"],
  ["/admin/roles", "Roles and permissions"],
  ["/admin/settings", "Settings"],
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell area="ADMIN" links={links}>
      {children}
    </PortalShell>
  );
}
