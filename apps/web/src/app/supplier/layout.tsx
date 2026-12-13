"use client";

import { PortalShell } from "@/components/portal/shell";

const links: Array<[string, string]> = [
  ["/supplier", "Dashboard"],
  ["/supplier/profile", "Profile"],
  ["/supplier/materials", "Materials"],
  ["/supplier/rfqs", "Assigned RFQs"],
  ["/supplier/offers", "Offers"],
  ["/supplier/orders", "Purchase orders"],
  ["/supplier/documents", "Documents"],
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell area="SUPPLIER PORTAL" links={links}>
      {children}
    </PortalShell>
  );
}
