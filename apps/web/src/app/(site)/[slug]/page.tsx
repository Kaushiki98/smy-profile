import type { Metadata } from "next";
import { notFound } from "next/navigation";

const pages: Record<string, { title: string; summary: string; body: string }> = {
  privacy: {
    title: "Privacy Policy",
    summary: "Draft privacy notice for buyer, supplier and website enquiries.",
    body: "DRAFT — review with qualified counsel before relying on this notice.\n\nLakshmi Enterprises collects business contact details, company identifiers you choose to provide, enquiry specifications and account credentials so that mineral enquiries, quotations and orders can be handled.\n\nPasswords are stored only as hashes. Verification and laboratory files are stored outside the public website and are available only to the accounts permitted to see them.\n\nWe do not sell personal information. Staff, hosting, email and, when configured, storage providers process data only to operate this platform.\n\nYou may ask for access or correction of your account details from inside the portal or by using the contact form once a company email address has been published.\n\nThis notice should be completed with the company’s registered legal name, address and the retention periods your counsel confirms.",
  },
  terms: {
    title: "Terms and Conditions",
    summary: "Draft terms for use of the website and portals.",
    body: "DRAFT — review with qualified counsel before relying on these terms.\n\nThe public website describes trading categories. It is not an offer to sell a specific parcel. A contract arises only when a quotation is accepted and an order is confirmed inside the platform, or when a separate written contract is signed.\n\nCatalogue photographs are representative unless a caption says they are company photographs. Chemical values, if shown, belong to the named batch and are not a general warranty.\n\nBuyer and supplier accounts must be approved. Each company may see only its own commercial records. Attempting to access another company’s records is not permitted.\n\nReplace this draft with the governing law, liability position and contracting entity your counsel approves.",
  },
  cookies: {
    title: "Cookie Policy",
    summary: "Draft notice for essential sign-in cookies and optional analytics.",
    body: "DRAFT — review with qualified counsel before relying on this notice.\n\nThe portals use essential httpOnly cookies to keep a signed-in session. These are required for buyer, supplier and staff access.\n\nIf a Google Analytics measurement ID is configured in the environment, the public site may load analytics. Until that ID is set, analytics cookies are not added by this application.\n\nYou can control non-essential cookies in your browser.",
  },
  "data-protection": {
    title: "Data Protection",
    summary: "Draft note on how business records are handled.",
    body: "DRAFT — review with qualified counsel before relying on this note.\n\nCommercial prices, supplier offers, margins and uploaded laboratory files are access-controlled. Buyers do not receive procurement prices or other suppliers’ offers. Suppliers do not receive other suppliers’ offers or the company’s margin.\n\nDatabase backups and the production hosting location should be recorded here once the company chooses its hosting region.\n\nStaff permissions are role-based and important actions are written to the audit log.",
  },
  disclaimer: {
    title: "Disclaimer",
    summary: "Limits of the catalogue and of any demonstration records.",
    body: "DRAFT — review with qualified counsel before relying on this disclaimer.\n\nProduct names describe trading categories. They are not a statement of chemical purity, stock, export history or certification.\n\nLakshmi Enterprises does not claim a laboratory result, certificate of origin, certificate of analysis or other regulatory document unless that document has been uploaded for the relevant batch and is labelled as such.\n\nDemonstration records, when present in a development environment, are labelled and are not commercial specifications.",
  },
  "enquiry-terms": {
    title: "Enquiry and Quotation Terms",
    summary: "Draft terms for RFQs and quotations.",
    body: "DRAFT — review with qualified counsel before relying on these terms.\n\nAn enquiry asks the company to review a requirement. It does not reserve material.\n\nA quotation states the commercial terms the company is prepared to offer for the quantity and period written on that quotation. It expires on the validity date. Acceptance in the buyer portal creates a sales order. A supplier purchase order and stock reservation follow only after the company confirms procurement.\n\nPrices may be stated in INR, USD, AED, EUR or another currency enabled in settings. Incoterms, when used, are EXW, FOB, CFR, CIF or DAP as selected on the quotation.\n\nReplace this draft with the payment, title, inspection and liability terms your counsel approves.",
  },
};

export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = pages[slug];
  return { title: page?.title || "Legal", description: page?.summary };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <p className="rounded-2xl border border-gold/40 bg-white px-4 py-3 text-sm text-navy">This page is a working draft and should be reviewed by qualified counsel before it is relied upon.</p>
      <h1 className="mt-6 font-display text-5xl text-navy">{page.title}</h1>
      <div className="mt-8 whitespace-pre-wrap text-sm leading-7 text-ink/80">{page.body}</div>
    </article>
  );
}
