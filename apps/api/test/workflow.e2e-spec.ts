import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";

const password = "Workflow!2026";

describe("RFQ to delivery", () => {
  let app: INestApplication;
  const stamp = Date.now();

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api/v1");
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("keeps buyer, supplier and admin on their own side of one order", async () => {
    const server = app.getHttpServer();
    const admin = await request(server).post("/api/v1/auth/login").send({ email: process.env.ADMIN_EMAIL || "admin@lakshmi.local", password: process.env.ADMIN_PASSWORD || "ChangeMe!DevOnly1" });
    expect(admin.status).toBe(201);
    const adminToken = admin.body.accessToken as string;

    const buyerEmail = `buyer.${stamp}@example.com`;
    const supplierEmail = `supplier.${stamp}@example.com`;
    const buyerReg = await request(server).post("/api/v1/auth/register/buyer").send({
      fullName: "Workflow Buyer", companyName: `Workflow Buyer ${stamp}`, email: buyerEmail, phone: "+919800000001",
      country: "India", state: "Gujarat", city: "Surat", businessAddress: "Workflow address 12", businessType: "Glass", password,
    });
    expect(buyerReg.status).toBe(201);
    const supplierReg = await request(server).post("/api/v1/auth/register/supplier").send({
      supplierName: "Workflow Supplier", companyName: `Workflow Supplier ${stamp}`, contactPerson: "Workflow Supplier",
      email: supplierEmail, phone: "+919800000002", country: "India", state: "Rajasthan", district: "Jaipur",
      address: "Workflow yard 4", gstin: `08AABCU${String(stamp).slice(-4)}R1Z5`, businessCategory: "Quartz", materialSourcingLocation: "Workflow location", password,
    });
    expect(supplierReg.status).toBe(201);

    await verify(server, buyerReg.body.devVerificationUrl);
    await verify(server, supplierReg.body.devVerificationUrl);
    const buyers = await request(server).get("/api/v1/admin/buyers?pageSize=100").set("Authorization", `Bearer ${adminToken}`);
    const suppliers = await request(server).get("/api/v1/admin/suppliers?pageSize=100").set("Authorization", `Bearer ${adminToken}`);
    const buyerCompany = buyers.body.data.find((row: { legalName: string }) => row.legalName === `Workflow Buyer ${stamp}`);
    const supplierCompany = suppliers.body.data.find((row: { legalName: string }) => row.legalName === `Workflow Supplier ${stamp}`);
    await request(server).post(`/api/v1/admin/buyers/${buyerCompany.id}/approve`).set("Authorization", `Bearer ${adminToken}`).expect(201);
    await request(server).post(`/api/v1/admin/suppliers/${supplierCompany.id}/approve`).set("Authorization", `Bearer ${adminToken}`).expect(201);

    const buyerLogin = await request(server).post("/api/v1/auth/login").send({ email: buyerEmail, password });
    const supplierLogin = await request(server).post("/api/v1/auth/login").send({ email: supplierEmail, password });
    const buyerToken = buyerLogin.body.accessToken as string;
    const supplierToken = supplierLogin.body.accessToken as string;
    const products = await request(server).get("/api/v1/products?pageSize=20");
    const glossy = products.body.data.find((row: { slug: string }) => row.slug === "glossy-quartz");

    const listing = await request(server).post("/api/v1/supplier/listings").set("Authorization", `Bearer ${supplierToken}`).send({
      productId: glossy.id, grade: "Workflow grade", availableStockMt: "150", expectedPricePerMt: "1000", currency: "INR", materialLocation: "Workflow location", sio2: "99.2",
    });
    expect(listing.status).toBe(201);
    await request(server).post(`/api/v1/supplier/listings/${listing.body.id}/submit`).set("Authorization", `Bearer ${supplierToken}`).expect(201);
    await request(server).post(`/api/v1/admin/listings/${listing.body.id}/approve`).set("Authorization", `Bearer ${adminToken}`).send({}).expect(201);

    const rfq = await request(server).post("/api/v1/buyer/rfqs").set("Authorization", `Bearer ${buyerToken}`).send({
      productId: glossy.id, contactName: "Workflow Buyer", companyName: `Workflow Buyer ${stamp}`, email: buyerEmail, quantityMt: 100, grade: "Workflow grade",
    });
    expect(rfq.status).toBe(201);
    expect(rfq.body.reference).toMatch(/^LE-RFQ-/);
    await request(server).post(`/api/v1/buyer/rfqs/${rfq.body.id}/submit`).set("Authorization", `Bearer ${buyerToken}`).expect(201);

    const other = await request(server).get(`/api/v1/buyer/rfqs/${rfq.body.id}`).set("Authorization", `Bearer ${supplierToken}`);
    expect(other.status).toBe(403);

    await request(server).post(`/api/v1/admin/rfqs/${rfq.body.id}/assign`).set("Authorization", `Bearer ${adminToken}`).send({ supplierCompanyIds: [supplierCompany.id] }).expect(201);
    const assignments = await request(server).get("/api/v1/supplier/assignments").set("Authorization", `Bearer ${supplierToken}`);
    const assignment = assignments.body.find((row: { rfq: { reference: string } }) => row.rfq.reference === rfq.body.reference);
    const offer = await request(server).post(`/api/v1/supplier/assignments/${assignment.id}/offer`).set("Authorization", `Bearer ${supplierToken}`).send({
      listingId: listing.body.id, pricePerMt: "1000", currency: "INR", quantityMt: "100", packaging: "Jumbo bags",
    });
    expect(offer.status).toBe(201);

    const hidden = await request(server).get("/api/v1/admin/offers").set("Authorization", `Bearer ${buyerToken}`);
    expect(hidden.status).toBe(403);

    const today = new Date();
    const valid = new Date(today.getTime() + 7 * 86400000).toISOString().slice(0, 10);
    const quotation = await request(server).post("/api/v1/admin/quotations").set("Authorization", `Bearer ${adminToken}`).send({
      offerId: offer.body.id, sellingPricePerMt: "1250", packagingAmount: "5000", freightAmount: "20000", taxRate: "5",
      commercialTerms: "Payment as agreed on this quotation.", deliveryTerms: "Delivery against the selected Incoterm.", validUntil: valid, incoterm: "FOB",
    });
    expect(quotation.status).toBe(201);
    expect(quotation.body.materialMargin).toBeDefined();
    await request(server).post(`/api/v1/admin/quotations/${quotation.body.id}/send`).set("Authorization", `Bearer ${adminToken}`).expect(201);
    const buyerQuote = await request(server).get(`/api/v1/buyer/quotations/${quotation.body.id}`).set("Authorization", `Bearer ${buyerToken}`);
    expect(buyerQuote.body.sellingTotal).toBeDefined();
    expect(buyerQuote.body.procurementPricePerMt).toBeUndefined();
    expect(buyerQuote.body.materialMargin).toBeUndefined();

    const order = await request(server).post(`/api/v1/buyer/quotations/${quotation.body.id}/accept`).set("Authorization", `Bearer ${buyerToken}`).send({});
    expect(order.status).toBe(201);
    const po = await request(server).post("/api/v1/admin/purchase-orders").set("Authorization", `Bearer ${adminToken}`).send({ salesOrderId: order.body.id, listingId: listing.body.id, terms: "Supply the reserved quantity." });
    expect(po.status).toBe(201);
    const again = await request(server).post("/api/v1/admin/purchase-orders").set("Authorization", `Bearer ${adminToken}`).send({ salesOrderId: order.body.id, listingId: listing.body.id });
    expect(again.status).toBe(400);

    const shipment = await request(server).post("/api/v1/admin/shipments").set("Authorization", `Bearer ${adminToken}`).send({ salesOrderId: order.body.id, purchaseOrderId: po.body.id, status: "DELIVERED", mode: "ROAD", trackingRef: `TRK-${stamp}` });
    expect(shipment.status).toBe(201);
    const buyerOrder = await request(server).get(`/api/v1/buyer/orders/${order.body.id}`).set("Authorization", `Bearer ${buyerToken}`);
    expect(buyerOrder.body.status).toBe("COMPLETED");
    expect(JSON.stringify(buyerOrder.body)).not.toContain("materialMargin");
  });
});

async function verify(server: Parameters<typeof request>[0], url?: string) {
  const token = new URL(url || "").searchParams.get("token");
  await request(server).post("/api/v1/auth/verify-email").send({ token }).expect(201);
}
