// Policy text for the public site. Written around how this site and its portals actually work.
// Facts that only the company can supply (registered entity, officers, fixed periods) are deliberately not invented.

export type LegalBlock = string | { list: string[] };
export type LegalSection = { heading: string; blocks: LegalBlock[] };
export type LegalDocument = { title: string; summary: string; sections: LegalSection[] };

export const legalDocuments: Record<string, LegalDocument> = {
  privacy: {
    title: "Privacy Policy",
    summary: "How Lakshmi Enterprises collects, uses and protects information from buyers, suppliers and visitors.",
    sections: [
      {
        heading: "Who we are",
        blocks: [
          "Lakshmi Enterprises (“we”, “us”) trades quartz and industrial minerals for buyers in India and overseas. This policy explains what personal information we collect through this website and our buyer and supplier portals, why we collect it and how we look after it.",
          "For the purposes of applicable data protection law, we decide why and how this information is used and so act as the data fiduciary (controller).",
        ],
      },
      {
        heading: "Information we collect",
        blocks: [
          {
            list: [
              "Enquiry and contact details: name, company, email address, phone number, country and the message or requirement you send us.",
              "Requirement details: product, grade or size, quantity, packaging, delivery location, currency and any specification notes or files you attach.",
              "Account details for the portals: name, business address, GSTIN, PAN and company registration number where you provide them, and your sign-in credentials. Passwords are stored only as irreversible hashes.",
              "Commercial records: quotations, offers, orders, shipment and document records linked to your company.",
              "Technical information: IP address, browser type, pages visited and security logs. Analytics data is collected only if you accept analytics cookies.",
            ],
          },
          "We do not ask for sensitive personal information and we do not knowingly collect information from children.",
        ],
      },
      {
        heading: "How we use it",
        blocks: [
          {
            list: [
              "To reply to enquiries, prepare quotations and run orders from enquiry to delivery.",
              "To review, approve and manage buyer and supplier accounts.",
              "To match buyer requirements with suppliers who can document the material.",
              "To keep the platform secure, prevent misuse and keep an audit record of important actions.",
              "To meet tax, export, accounting and other legal obligations.",
              "To understand how the site is used and improve it, where you have accepted analytics.",
            ],
          },
          "We do not sell personal information and we do not use it for unrelated marketing without your consent.",
        ],
      },
      {
        heading: "Who we share it with",
        blocks: [
          "Information is shared only as needed to do the work you asked for:",
          {
            list: [
              "Suppliers, when a buyer requirement is assigned to them. Buyers do not receive supplier pricing, and suppliers do not receive our margin or other suppliers’ offers.",
              "Service providers that host the platform, deliver email, store files, monitor errors and, with your consent, provide analytics. They may process data only on our instructions.",
              "Logistics, inspection and banking partners involved in an order you have confirmed.",
              "Authorities, where the law requires it.",
            ],
          },
        ],
      },
      {
        heading: "International transfers",
        blocks: [
          "Our buyers are in many countries and our service providers may store or process information outside India. Where this happens we take steps to keep the information protected in line with this policy and applicable law.",
        ],
      },
      {
        heading: "How long we keep it",
        blocks: [
          "We keep information for as long as it is needed for the purpose it was collected, to perform contracts and to meet accounting, tax and legal requirements. Enquiries that do not lead to an order are not kept longer than is reasonably necessary. When information is no longer needed it is deleted or anonymised.",
        ],
      },
      {
        heading: "Security",
        blocks: [
          "Access to portal records is role based, so each company sees only its own records. Sessions use secure cookies, passwords are hashed, uploaded documents are kept in private storage and important actions are logged. No system is completely secure, so please use a strong, unique password and tell us promptly if you suspect misuse.",
        ],
      },
      {
        heading: "Your rights",
        blocks: [
          "You may ask us to give you a summary of the personal information we hold, correct or update it, erase it where we no longer need it, or withdraw consent you have given. You may also nominate another person to exercise these rights for you. To make a request, use the contact details below. We may need to confirm your identity first.",
        ],
      },
      {
        heading: "Changes to this policy",
        blocks: [
          "We may update this policy as the business or the law changes. The date at the top of this page shows the latest version. Material changes will be made clear on this site.",
        ],
      },
    ],
  },

  terms: {
    title: "Terms and Conditions",
    summary: "Terms for using the Lakshmi Enterprises website and the buyer and supplier portals.",
    sections: [
      {
        heading: "Using this site",
        blocks: [
          "By using this website or signing in to a portal you agree to these terms. If you use the site for a company, you confirm you are authorised to bind it. If you do not agree, please do not use the site.",
        ],
      },
      {
        heading: "What the website is",
        blocks: [
          "The public pages describe the categories of quartz and industrial minerals we trade. They are information only and are not an offer to sell a particular parcel. A contract is formed only when a written quotation is accepted and an order is confirmed, or when a separate written contract is signed. See the Quotation Terms for how that works.",
        ],
      },
      {
        heading: "Accounts",
        blocks: [
          {
            list: [
              "Buyer and supplier accounts are subject to verification and approval. We may refuse, suspend or close an account at our discretion.",
              "Information you give for registration must be accurate and kept up to date, including company and tax details.",
              "You are responsible for keeping your credentials confidential and for activity under your account. Tell us at once if you suspect unauthorised use.",
              "Each company may view only its own commercial records. Trying to access another company’s records is prohibited.",
            ],
          },
        ],
      },
      {
        heading: "Acceptable use",
        blocks: [
          "You agree not to misuse the site. In particular, you will not:",
          {
            list: [
              "submit false, misleading or fraudulent enquiries, offers or documents;",
              "upload malware, or files you do not have the right to share;",
              "scrape, overload or probe the site or its security;",
              "use the site to approach our buyers or suppliers outside the platform in breach of confidentiality.",
            ],
          },
        ],
      },
      {
        heading: "Suppliers",
        blocks: [
          "Suppliers confirm that listed material, quantities and documents are genuine and that they have the right to sell it. Offers are valid for the period stated. Supplier prices and terms are confidential and are not disclosed to buyers.",
        ],
      },
      {
        heading: "Intellectual property",
        blocks: [
          "The site, its design, text, catalogue content and photographs belong to Lakshmi Enterprises or its licensors. You may view and print pages for your own business use. You may not copy, republish or reuse them commercially without written permission.",
        ],
      },
      {
        heading: "Availability",
        blocks: [
          "We work to keep the site available but do not promise it will be uninterrupted or error free. We may change or withdraw features, and may carry out maintenance without notice.",
        ],
      },
      {
        heading: "Limits on our liability",
        blocks: [
          "To the extent the law allows, we are not liable for indirect or consequential loss, loss of profit, or loss arising from your reliance on the general information on the public pages. Nothing in these terms limits liability that cannot be limited by law. Liability for a specific order is governed by the quotation and order terms for that order.",
        ],
      },
      {
        heading: "Governing law",
        blocks: [
          "These terms are governed by the laws of India. Disputes are subject to the courts having jurisdiction over our registered office, unless a signed contract states otherwise.",
        ],
      },
      {
        heading: "Changes and contact",
        blocks: [
          "We may update these terms. Continued use after a change means you accept the updated terms. Questions can be sent using the contact details below.",
        ],
      },
    ],
  },

  cookies: {
    title: "Cookie Policy",
    summary: "The cookies and browser storage used by this site and how to control them.",
    sections: [
      {
        heading: "What this covers",
        blocks: [
          "Cookies are small files saved in your browser. We also use browser storage for one setting. This page lists what is used and why.",
        ],
      },
      {
        heading: "Essential cookies",
        blocks: [
          "These keep you signed in to the buyer, supplier and staff portals and protect your session. They are set only when you sign in and are needed for the portals to work.",
          {
            list: [
              "le_access: a short-lived sign-in cookie that proves you are signed in.",
              "le_refresh: a longer-lived cookie that renews your sign-in so you are not asked to log in repeatedly.",
            ],
          },
          "Both are marked HttpOnly, so scripts on the page cannot read them. Signing out removes them. Because they are essential, they do not need consent.",
        ],
      },
      {
        heading: "Your analytics choice",
        blocks: [
          "When analytics is enabled on the site, a banner asks you to accept or decline. Your choice is remembered in your browser storage under the name le_analytics_consent, so you are not asked again on every page.",
          {
            list: [
              "If you decline, no analytics scripts are loaded and nothing is sent to the analytics provider.",
              "If you accept, we use Google Analytics to count visits and see which pages are useful. It sets its own cookies and receives information such as your approximate location, device and the pages you view.",
            ],
          },
        ],
      },
      {
        heading: "Changing your mind",
        blocks: [
          "You can remove cookies and site data at any time in your browser settings. Clearing the site data for this site also clears your saved analytics choice, so the banner will appear again. Most browsers can also block cookies, but the portals will not work without the essential ones.",
        ],
      },
      {
        heading: "Updates",
        blocks: ["We will update this page if the cookies we use change."],
      },
    ],
  },

  "data-protection": {
    title: "Data Protection",
    summary: "How we handle personal data under India’s data protection law and good international practice.",
    sections: [
      {
        heading: "Our approach",
        blocks: [
          "We handle personal data in line with India’s Digital Personal Data Protection Act, 2023, and with practices expected by buyers in other regions. This page describes the principles we follow. The Privacy Policy describes the information we collect.",
        ],
      },
      {
        heading: "Principles",
        blocks: [
          {
            list: [
              "Lawful and clear purpose: we use personal data only for the purposes explained to you, and only with your consent or another lawful ground.",
              "Minimum necessary: we ask only for the details we need to handle an enquiry, account or order.",
              "Accuracy: we keep records up to date and correct them when told.",
              "Limited storage: we keep data only as long as it is needed, then delete or anonymise it.",
              "Security: we use safeguards proportionate to the information held.",
              "Accountability: we can show how personal data is handled.",
            ],
          },
        ],
      },
      {
        heading: "Safeguards in place",
        blocks: [
          {
            list: [
              "Role-based access, so staff and portal users see only what their role needs.",
              "Separation between companies: buyers and suppliers see only their own records.",
              "Hashed passwords, secure sign-in cookies and optional two-step verification for staff accounts.",
              "Private storage for uploaded specifications, laboratory reports and commercial documents.",
              "An audit log of important actions on the platform.",
              "Service providers process data only on our instructions.",
            ],
          },
        ],
      },
      {
        heading: "Your rights",
        blocks: [
          "As a data principal you may ask to access a summary of your personal data, have it corrected or erased, withdraw consent, seek redress for a grievance and nominate someone to act for you if you cannot. We will respond within a reasonable time and tell you if we cannot act on a request and why.",
        ],
      },
      {
        heading: "Personal data breaches",
        blocks: [
          "If a breach affects personal data we will investigate and contain it, and notify the Data Protection Board of India and affected people as the law requires.",
        ],
      },
      {
        heading: "Transfers and processors",
        blocks: [
          "Personal data may be processed by our service providers and, where an order requires it, shared with partners in other countries. We do not transfer data to any country that Indian law restricts.",
        ],
      },
      {
        heading: "Complaints",
        blocks: [
          "If you are unhappy with how we handled your data, contact us first using the details below and we will try to resolve it. You also have the right to approach the Data Protection Board of India.",
        ],
      },
    ],
  },

  disclaimer: {
    title: "Disclaimer",
    summary: "Limits of the information on this site about quartz and industrial mineral products.",
    sections: [
      {
        heading: "Information, not an offer",
        blocks: [
          "Product names and descriptions on this site, such as Glossy Quartz - Low EC, Milky Quartz, Granular Quartz Lumps, M Grade, B Grade, quartz powder and quartz granules, describe trading categories. They are not an offer to sell a specific lot and do not reserve any stock.",
        ],
      },
      {
        heading: "Photographs",
        blocks: [
          "Photographs show representative material. Colour, lustre, lump size and surface appearance vary between batches and cannot be judged from an image. Where a photograph is of our own stock, the caption says so.",
        ],
      },
      {
        heading: "Specifications belong to the batch",
        blocks: [
          "Quartz is a natural material. Its chemistry and physical properties vary by source and by batch. We do not give a fixed purity for any category. Values such as silica (SiO2), iron oxide (Fe2O3), alumina (Al2O3), electrical conductivity (EC), moisture, size and mesh apply only to the batch named in its laboratory or inspection report.",
          {
            list: [
              "Mesh and micron figures are approximate sieve openings, not guaranteed particle sizes or a particle-size distribution.",
              "Millimetre ranges for granules and lumps are the sizes listed for enquiry and are confirmed per shipment.",
              "Where figures differ between this site and a batch report or quotation, the batch report or quotation applies.",
            ],
          },
        ],
      },
      {
        heading: "Suitability for your use",
        blocks: [
          "Whether a material suits glass, ceramics, foundry, engineered stone, solar, electronics, paints or any other process depends on your own specification and process. Please test samples and confirm suitability yourself before committing to a purchase.",
        ],
      },
      {
        heading: "Health and safety",
        blocks: [
          "Handling, grinding or processing quartz, especially fine powder, can produce respirable crystalline silica dust, which is harmful if inhaled over time. Buyers are responsible for safe handling, storage and compliance with the occupational health and safety rules that apply to them. Ask us for any safety information we hold for the material you are buying.",
        ],
      },
      {
        heading: "Prices and availability",
        blocks: [
          "Prices are not published on this site. A price is binding only when it appears on a written quotation within its validity period. Availability changes without notice.",
        ],
      },
      {
        heading: "Third-party links and content",
        blocks: [
          "Links to other sites are for convenience. We do not control and are not responsible for their content.",
        ],
      },
    ],
  },

  "enquiry-terms": {
    title: "Quotation Terms",
    summary: "How an enquiry becomes a quotation, an order and a delivery.",
    sections: [
      {
        heading: "1. Enquiry",
        blocks: [
          "An enquiry asks us to review a requirement. It does not reserve material and does not commit either side. Each enquiry receives a reference number. Public enquiries are accepted from 10 to 1,000,000 tonnes. Larger or smaller requirements can be discussed through the contact page.",
        ],
      },
      {
        heading: "2. Review",
        blocks: [
          "We review the product, grade or size, quantity, packaging, destination and any chemistry or size limits you give. We may ask for more detail, offer an alternative or decline an enquiry we cannot supply.",
        ],
      },
      {
        heading: "3. Quotation",
        blocks: [
          "A quotation is our written offer. It states:",
          {
            list: [
              "the product, grade or size and the quantity in metric tonnes;",
              "the price per tonne and the currency, which may be INR, USD, AED, EUR or another currency we have enabled;",
              "packaging, such as bulk, jumbo bags or standard bags;",
              "delivery terms, where an Incoterm is used, such as EXW, FOB, CFR, CIF or DAP;",
              "taxes and duties that apply, and which side bears them;",
              "payment terms, and the date until which the quotation is valid.",
            ],
          },
          "A quotation lapses after its validity date. We may issue a revised quotation, which replaces the earlier one.",
        ],
      },
      {
        heading: "4. Acceptance and order",
        blocks: [
          "Accepting a quotation in the buyer portal, or confirming it in writing, creates a sales order on the terms of that quotation. A supplier purchase order and any stock reservation follow once we confirm procurement. Terms in a buyer’s own purchase order do not apply unless we have agreed them in writing.",
        ],
      },
      {
        heading: "5. Quantity, quality and inspection",
        blocks: [
          {
            list: [
              "Quantity: bulk shipments may vary within the tolerance stated on the quotation. Where none is stated, the usual trade tolerance for bulk minerals applies.",
              "Specification: the agreed specification is the one on the quotation or the batch report named in it. It is not a general product claim.",
              "Samples and inspection: a buyer may request a sample and may appoint an independent inspection agency before shipment, at the buyer’s cost, if this is agreed before the order is confirmed.",
              "Claims: any complaint about quantity or quality must be made in writing within the period stated on the quotation, with supporting evidence such as a test report, and the material kept available for inspection.",
            ],
          },
        ],
      },
      {
        heading: "6. Delivery, title and risk",
        blocks: [
          "Delivery dates are estimates unless stated as firm. Risk and cost of transport pass according to the Incoterm named on the quotation. Title to the goods passes on full payment unless the quotation says otherwise. Export and shipping documents, such as the commercial invoice and packing list, are issued as agreed on the order.",
        ],
      },
      {
        heading: "7. Payment",
        blocks: [
          "Payment is made in the currency and by the method stated on the quotation. We may delay shipment or cancel an order if payment is not received as agreed.",
        ],
      },
      {
        heading: "8. Cancellation and changes",
        blocks: [
          "A confirmed order may be changed or cancelled only by written agreement. Where material has already been procured or shipped, the buyer bears the costs reasonably incurred.",
        ],
      },
      {
        heading: "9. Events beyond our control",
        blocks: [
          "Neither side is liable for delay or failure caused by events outside its reasonable control, such as natural events, mine or plant stoppages, transport or port disruption, government action or war. The affected side will tell the other promptly and the delivery period will be extended accordingly.",
        ],
      },
      {
        heading: "10. Liability and governing law",
        blocks: [
          "Our liability for an order is limited to the value of the goods concerned, and we are not liable for indirect or consequential loss, to the extent the law allows. These terms are governed by the laws of India, and disputes are subject to the courts having jurisdiction over our registered office, unless a signed contract states otherwise.",
        ],
      },
    ],
  },
};
