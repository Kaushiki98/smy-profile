"use client";

import { PortalShell } from "@/components/portal/shell";

const links: Array<[string, string]> = [
  ["/buyer", "Dashboard"],
  ["/buyer/profile", "Profile"],
  ["/buyer/rfqs", "RFQs"],
  ["/buyer/quotations", "Quotations"],
  ["/buyer/orders", "Orders"],
  ["/buyer/documents", "Documents"],
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell area="BUYER PORTAL" links={links}>
      {children}
    </PortalShell>
  );
}
