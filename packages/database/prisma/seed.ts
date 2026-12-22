import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PERMISSIONS: Array<[string, string]> = [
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
];

const ALL = PERMISSIONS.map(([key]) => key);
const SALES = [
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
const PROCUREMENT = [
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
const FINANCE = ["dashboard.view", "quotations.manage", "orders.manage", "documents.manage", "reports.export"];

const PRODUCTS = [
  [
    "Glossy Quartz",
    "glossy-quartz",
    "A quartz category requested where surface appearance is part of the buyer’s grade discussion.",
    "Glossy quartz is offered as a trading category. Colour, lustre and chemistry are confirmed against the batch, not from the photograph.",
    "/media/glossy-quartz-v2.jpg",
    "Representative glossy white quartz",
  ],
  [
    "Milky Quartz",
    "milky-quartz",
    "Opaque white quartz supplied against an agreed batch specification.",
    "Milky quartz is a common industrial quartz description. Suitability for glass, ceramic or other use depends on the batch report.",
    "/media/milky-quartz.jpg",
    "Representative milky quartz",
  ],
  [
    "Low EC Quartz",
    "low-ec-quartz",
    "Quartz enquiries where electrical conductivity is a stated requirement.",
    "Low EC is a buyer requirement, not a standing certificate. Conductivity is recorded per batch when a laboratory result is available.",
    "/media/glossy-quartz-v2.jpg",
    "Representative quartz imagery. Conductivity is confirmed by batch report, not by photograph.",
  ],
  [
    "Low Iron Quartz",
    "low-iron-quartz",
    "Quartz enquiries where iron content is a stated requirement.",
    "Iron content is a batch measurement. This catalogue entry does not state a purity or Fe2O3 figure.",
    "/media/milky-quartz.jpg",
    "Representative quartz imagery. Iron content is confirmed by batch report, not by photograph.",
  ],
  [
    "Raw Quartz Lumps",
    "raw-quartz-lumps",
    "Unprocessed quartz lumps for buyers who will agree size and chemistry per shipment.",
    "Lump size, moisture and chemistry are confirmed from the material that is actually offered.",
    "/media/quartz-lumps.jpg",
    "Representative raw quartz lumps",
  ],
  [
    "Processed Quartz",
    "processed-quartz",
    "Quartz that has been sized or otherwise prepared before dispatch.",
    "Processing details, mesh and chemistry are agreed for the batch being supplied.",
    "/media/quartz-lumps.jpg",
    "Representative quartz material",
  ],
  [
    "Quartz Powder",
    "quartz-powder",
    "Fine quartz powder offered in 100, 200, 300 and 325 mesh. Chemistry is confirmed on the batch.",
    "Four mesh grades are listed. Micron figures are approximate sieve openings, not guaranteed particle sizes. Chemical values appear only when a batch report is published.",
    "/media/quartz-powder.jpg",
    "Representative quartz powder",
  ],
  [
    "Other Industrial Minerals",
    "other-industrial-minerals",
    "A route for industrial mineral enquiries outside the named quartz categories.",
    "Tell us the mineral, the specification you need and the quantity. Availability is confirmed only after sourcing.",
    "/media/mineral-loading.jpg",
    "Representative bulk mineral handling",
  ],
];

const LEGAL: Record<string, { title: string; summary: string; body: string }> = {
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

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.DEMO_SEED === "true") {
    throw new Error("Refusing to load demonstration records when NODE_ENV is production");
  }
  const password = process.env.ADMIN_PASSWORD || "";
  if (process.env.NODE_ENV === "production" && (!password || password.includes("ChangeMe"))) {
    throw new Error("Set a strong ADMIN_PASSWORD before seeding production");
  }

  for (const [key, description] of PERMISSIONS) {
    await prisma.permission.upsert({ where: { key }, update: { description }, create: { key, description } });
  }
  const permissionRows = await prisma.permission.findMany();
  const idFor = (key: string) => permissionRows.find((row) => row.key === key)!.id;

  const roleMap: Record<string, string[]> = {
    SUPER_ADMIN: ALL,
    ADMIN: ALL,
    SALES,
    PROCUREMENT,
    FINANCE,
    BUYER: ["buyer.portal"],
    SUPPLIER: ["supplier.portal"],
  };
  for (const [name, keys] of Object.entries(roleMap)) {
    const role = await prisma.role.upsert({
      where: { name },
      update: { description: `${name} system role`, isSystem: true },
      create: { name, description: `${name} system role`, isSystem: true },
    });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId: role.id, permissionId: idFor(key) })),
    });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@lakshmi.local").toLowerCase();
  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: "SUPER_ADMIN" } });
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        fullName: process.env.ADMIN_NAME || "Platform Administrator",
        passwordHash: await bcrypt.hash(password || "ChangeMe!DevOnly1", 12),
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
        roles: { create: { roleId: adminRole.id } },
      },
    });
  }

  const category = await prisma.productCategory.upsert({
    where: { slug: "quartz" },
    update: {
      name: "Quartz",
      description: "Quartz categories traded by enquiry. Specifications are recorded per batch.",
    },
    create: {
      name: "Quartz",
      slug: "quartz",
      description: "Quartz categories traded by enquiry. Specifications are recorded per batch.",
      sortOrder: 1,
    },
  });

  for (const [index, [name, slug, summary, description, imageUrl, imageAlt]] of PRODUCTS.entries()) {
    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        name,
        summary,
        description,
        imageUrl,
        imageAlt,
        isPublished: true,
        categoryId: category.id,
        sortOrder: index + 1,
      },
      create: {
        name,
        slug,
        summary,
        description,
        applications:
          "Enquiries may come from glass, ceramics, foundry, engineered stone, construction materials and other industrial buyers. A grade is confirmed only against the batch being offered.",
        imageUrl,
        imageAlt,
        isPublished: true,
        categoryId: category.id,
        sortOrder: index + 1,
      },
    });
    const parameters = [
      ["SiO2", "%"],
      ["Fe2O3", "%"],
      ["Al2O3", "%"],
      ["Electrical conductivity", ""],
      ["Moisture", "%"],
      ["Size", ""],
      ["Mesh", ""],
    ];
    const powderParameters =
      slug === "quartz-powder"
        ? [
            ["SiO2", "%"],
            ["Fe2O3", "%"],
            ["Al2O3", "%"],
            ["TiO2", "%"],
            ["Moisture", "%"],
            ["LOI", "%"],
            ["Whiteness", ""],
            ["Mesh", ""],
            ["Micron", ""],
            ["D50", "µm"],
            ["D97", "µm"],
            ["Test method", ""],
            ["Batch number", ""],
          ]
        : parameters;
    for (const [order, [parameter, unit]] of powderParameters.entries()) {
      const existing = await prisma.productSpecification.findFirst({ where: { productId: product.id, parameter } });
      if (!existing) {
        await prisma.productSpecification.create({
          data: {
            productId: product.id,
            parameter,
            unit: unit || null,
            notes: "Value is entered on the batch, not on the catalogue.",
            sortOrder: order,
          },
        });
      }
    }
    if (slug === "quartz-powder") {
      const grades = [
        ["100 Mesh", "100-mesh", "100 Mesh", 150, "Coarse powder", 1],
        ["200 Mesh", "200-mesh", "200 Mesh", 75, "Medium powder", 2],
        ["300 Mesh", "300-mesh", "300 Mesh", 50, "Fine powder", 3],
        ["325 Mesh", "325-mesh", "325 Mesh", 45, "Extra-fine powder", 4],
      ] as const;
      for (const [name, gradeSlug, meshLabel, micron, fineness, sortOrder] of grades) {
        await prisma.productGrade.upsert({
          where: { productId_slug: { productId: product.id, slug: gradeSlug } },
          update: { name, meshLabel, micronApprox: micron, fineness, sortOrder, isActive: true },
          create: {
            productId: product.id,
            name,
            slug: gradeSlug,
            meshLabel,
            micronApprox: micron,
            fineness,
            packaging: "25 kg bags, 50 kg bags, Jumbo bags, Bulk",
            availability: "ON_REQUEST",
            imageUrl: "/media/quartz-powder.jpg",
            imageAlt: "Representative quartz powder",
            isActive: true,
            sortOrder,
          },
        });
      }
    }
  }

  await prisma.siteSetting.upsert({
    where: { key: "company" },
    update: {},
    create: {
      key: "company",
      value: {
        companyName: "Lakshmi Enterprises",
        legalName: "Lakshmi Enterprises",
        tagline: "Pure Minerals. Trusted Partnerships. Global Supply.",
        description:
          "Lakshmi Enterprises specializes in quartz and industrial mineral trading, connecting dependable sources with businesses seeking quality raw materials and reliable bulk supply.",
        address: "",
        phone: "",
        whatsapp: "",
        email: "",
        mapEmbedUrl: "",
        legalReviewPending: true,
        currencies: ["INR", "USD", "AED", "EUR"],
      },
    },
  });

  for (const [slug, page] of Object.entries(LEGAL)) {
    await prisma.contentPage.upsert({
      where: { slug },
      update: { title: page.title, summary: page.summary, body: page.body, published: true },
      create: { slug, title: page.title, summary: page.summary, body: page.body, published: true },
    });
  }

  const gallery = [
    [
      "Quartz lumps",
      "Representative imagery of quartz lumps. Replace with company photographs when they are available.",
      "quartz-lumps",
      "/media/quartz-lumps.jpg",
    ],
    [
      "Glossy quartz",
      "Representative imagery. Surface appearance is not a chemical specification.",
      "glossy",
      "/media/glossy-quartz-v2.jpg",
    ],
    ["Milky quartz", "Representative imagery of milky quartz.", "milky", "/media/milky-quartz.jpg"],
    [
      "Raw material",
      "Representative raw mineral. This is not a photograph of a Lakshmi Enterprises stockyard unless replaced by one.",
      "raw",
      "/media/quartz-lumps.jpg",
    ],
    [
      "Loading",
      "Representative bulk handling scene, not a company operation.",
      "loading",
      "/media/mineral-loading.jpg",
    ],
    [
      "Packaging",
      "Representative fine material. Packaging is agreed per order.",
      "packaging",
      "/media/quartz-powder.jpg",
    ],
  ];
  for (const [index, [title, caption, categoryName, imageUrl]] of gallery.entries()) {
    const existing = await prisma.galleryItem.findFirst({ where: { title } });
    if (!existing) {
      await prisma.galleryItem.create({
        data: {
          title,
          caption,
          category: categoryName,
          imageUrl,
          altText: caption,
          isRepresentative: true,
          sortOrder: index,
          published: true,
        },
      });
    }
  }

  if (process.env.DEMO_SEED === "true") {
    await seedDemonstration();
  }
  console.log("Seed completed.");
}

async function seedDemonstration() {
  const buyerEmail = (process.env.DEMO_BUYER_EMAIL || "demo.buyer@example.com").toLowerCase();
  const supplierEmail = (process.env.DEMO_SUPPLIER_EMAIL || "demo.supplier@example.com").toLowerCase();
  const buyerPassword = process.env.DEMO_BUYER_PASSWORD || "DemoBuyer!2026";
  const supplierPassword = process.env.DEMO_SUPPLIER_PASSWORD || "DemoSupplier!2026";
  const buyerRole = await prisma.role.findUniqueOrThrow({ where: { name: "BUYER" } });
  const supplierRole = await prisma.role.findUniqueOrThrow({ where: { name: "SUPPLIER" } });

  const buyer = await ensureDemoUser({
    email: buyerEmail,
    password: buyerPassword,
    fullName: "Demonstration Buyer",
    phone: "+910000000001",
    roleId: buyerRole.id,
    company: {
      legalName: "Demonstration Buyer Company",
      type: "BUYER" as const,
      country: "India",
      businessType: "Glass",
    },
    address: {
      line1: "Demonstration address — not a real site",
      city: "Demonstration City",
      state: "Demonstration State",
      country: "India",
    },
  });
  await prisma.buyerProfile.upsert({
    where: { companyId: buyer.companyId },
    update: {},
    create: { companyId: buyer.companyId, primaryUserId: buyer.id, businessType: "Glass" },
  });

  const supplier = await ensureDemoUser({
    email: supplierEmail,
    password: supplierPassword,
    fullName: "Demonstration Supplier",
    phone: "+910000000002",
    roleId: supplierRole.id,
    company: {
      legalName: "Demonstration Supplier Company",
      type: "SUPPLIER" as const,
      country: "India",
      businessType: "Quartz sourcing",
      gstin: "22AAAAA0000A1Z5",
    },
    address: {
      line1: "Demonstration sourcing address — not a real site",
      state: "Demonstration State",
      district: "Demonstration District",
      country: "India",
    },
  });
  await prisma.supplierProfile.upsert({
    where: { companyId: supplier.companyId },
    update: {},
    create: {
      companyId: supplier.companyId,
      primaryUserId: supplier.id,
      contactPerson: "Demonstration Supplier",
      businessCategory: "Quartz sourcing",
      materialSourcingLocation: "Demonstration location",
      district: "Demonstration District",
    },
  });

  const product = await prisma.product.findUniqueOrThrow({ where: { slug: "glossy-quartz" } });
  const existing = await prisma.supplierListing.findFirst({
    where: { supplierCompanyId: supplier.companyId, isDemonstration: true, grade: "Demonstration grade" },
  });
  if (!existing) {
    const listing = await prisma.supplierListing.create({
      data: {
        supplierCompanyId: supplier.companyId,
        productId: product.id,
        materialType: "Quartz",
        grade: "Demonstration grade",
        sio2: "99.100",
        fe2o3: "0.050",
        al2o3: "0.200",
        electricalConductivity: "8.0000",
        ecUnit: "µS/cm — demonstration unit",
        moisture: "0.200",
        size: "10-50 mm demonstration",
        mesh: null,
        availableStockMt: "500.000",
        reservedMt: "0",
        minimumOrderMt: "20.000",
        expectedPricePerMt: "2500.00",
        currency: "INR",
        materialLocation: "Demonstration location",
        packaging: "Jumbo bags",
        loadingAvailability: "Demonstration only",
        status: "APPROVED",
        publishOnWebsite: false,
        isDemonstration: true,
        inventory: { create: { onHandMt: "500.000", reservedMt: "0" } },
        movements: {
          create: {
            type: "IN",
            quantityMt: "500.000",
            notes: "Demonstration opening stock — not commercial inventory",
          },
        },
      },
    });
    await prisma.materialBatch.create({
      data: {
        productId: product.id,
        listingId: listing.id,
        batchCode: "DEMO-NOT-COMMERCIAL",
        notes:
          "Demonstration sample for workflow testing. Not a commercial specification and not published on the website.",
        publishOnWebsite: false,
        isDemonstration: true,
        results: {
          create: [
            {
              parameter: "SiO2",
              value: "99.100",
              unit: "%",
              laboratoryName: "Demonstration laboratory — not a real report",
            },
            {
              parameter: "Fe2O3",
              value: "0.050",
              unit: "%",
              laboratoryName: "Demonstration laboratory — not a real report",
            },
          ],
        },
      },
    });
  }
}

async function ensureDemoUser(input: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  roleId: string;
  company: { legalName: string; type: "BUYER" | "SUPPLIER"; country: string; businessType: string; gstin?: string };
  address: { line1: string; city?: string; state?: string; district?: string; country: string };
}) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing?.companyId) return { id: existing.id, companyId: existing.companyId };
  const company = await prisma.company.create({
    data: { ...input.company, status: "APPROVED", isDemonstration: true, reviewedAt: new Date() },
  });
  const user = await prisma.user.create({
    data: {
      email: input.email,
      fullName: input.fullName,
      phone: input.phone,
      passwordHash: await bcrypt.hash(input.password, 12),
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
      companyId: company.id,
      roles: { create: { roleId: input.roleId } },
    },
  });
  await prisma.address.create({
    data: { companyId: company.id, label: "Demonstration", isPrimary: true, ...input.address },
  });
  await prisma.contact.create({
    data: {
      companyId: company.id,
      name: input.fullName,
      email: input.email,
      phone: input.phone,
      isPrimary: true,
      title: "Demonstration contact",
    },
  });
  return { id: user.id, companyId: company.id };
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
