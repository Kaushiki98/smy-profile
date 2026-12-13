export const PERMISSIONS = [
  ["dashboard.view", "View the admin dashboard"],
  ["buyers.read", "View buyers"],
  ["buyers.approve", "Approve or reject buyers"],
  ["suppliers.read", "View suppliers"],
  ["suppliers.approve", "Approve or reject suppliers"],
  ["products.manage", "Manage products, categories, gallery and pages"],
  ["specifications.manage", "Manage specification templates, batches and laboratory results"],
  ["inventory.manage", "Manage stock and reservations"],
  ["listings.review", "Review supplier material listings"],
  ["rfqs.read", "View enquiries and RFQs"],
  ["rfqs.assign", "Assign RFQs to suppliers"],
  ["offers.read", "View and compare supplier offers"],
  ["quotations.manage", "Create, revise and send quotations"],
  ["orders.manage", "Manage sales orders"],
  ["purchase_orders.manage", "Manage purchase orders"],
  ["shipments.manage", "Record shipments"],
  ["documents.manage", "Upload and manage documents"],
  ["crm.manage", "Manage follow-ups"],
  ["reports.export", "View and export reports"],
  ["users.manage", "Manage staff accounts"],
  ["roles.manage", "Manage roles and permissions"],
  ["settings.manage", "Manage company settings and website content"],
  ["buyer.portal", "Use the buyer portal"],
  ["supplier.portal", "Use the supplier portal"],
] as const;

export const STAFF_ROLES = ["SUPER_ADMIN", "ADMIN", "SALES", "PROCUREMENT", "FINANCE"] as const;
export const INCOTERMS = ["EXW", "FOB", "CFR", "CIF", "DAP"] as const;
export const PACKAGING = ["Bulk", "Jumbo bags", "Standard bags", "Other"] as const;
export const CURRENCY_FALLBACK = ["INR", "USD", "AED", "EUR"] as const;

export const SALES_ROLE_PERMISSIONS = [
  "dashboard.view",
  "buyers.read",
  "buyers.approve",
  "rfqs.read",
  "rfqs.assign",
  "offers.read",
  "quotations.manage",
  "orders.manage",
  "documents.manage",
  "crm.manage",
  "reports.export",
];

export const PROCUREMENT_ROLE_PERMISSIONS = [
  "dashboard.view",
  "suppliers.read",
  "suppliers.approve",
  "products.manage",
  "specifications.manage",
  "inventory.manage",
  "listings.review",
  "rfqs.read",
  "rfqs.assign",
  "offers.read",
  "purchase_orders.manage",
  "shipments.manage",
  "documents.manage",
];

export const FINANCE_ROLE_PERMISSIONS = [
  "dashboard.view",
  "quotations.manage",
  "orders.manage",
  "documents.manage",
  "reports.export",
];

export const ADMIN_ONLY_QUOTE_FIELDS = [
  "procurementPricePerMt",
  "procurementTotal",
  "materialMargin",
  "offerId",
  "offer",
] as const;
