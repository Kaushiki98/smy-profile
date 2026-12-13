"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ApiError, api } from "@/lib/api";
import { money, tonnes } from "@/lib/utils";
import { Badge, Empty } from "@/components/portal/shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Area, Field } from "@/components/ui/field";
import { incoterms } from "@/lib/places";
import { quantityLabel } from "@/lib/utils";
import { BatchForm, DocumentForm, GradeDesk } from "@/components/admin/grades";

type Analytics = {
  includesDemonstrationData: boolean;
  counts: Record<string, number>;
  charts: {
    monthlyRfqs: Array<{ month: string; count: number }>;
    orderStatus: Array<{ status: string; count: number }>;
    demand: Array<{ name: string; quantity: string }>;
    sales: Array<{ month: string; currency: string; total: string }>;
    supplierPerformance: Array<{ supplier: string; offers: number; accepted: number; completed: number }>;
    conversion: { rfqs: number; orders: number; rate: number };
  };
};

export function AdminDashboard() {
  const [data, setData] = useState<Analytics | null>(null);
  useEffect(() => {
    api<Analytics>("/admin/analytics")
      .then(setData)
      .catch(() => setData(null));
  }, []);
  if (!data) return <p className="text-sm text-mute">Loading figures from the database…</p>;
  const cards = [
    ["Buyers", data.counts.buyers],
    ["Suppliers", data.counts.suppliers],
    ["Pending suppliers", data.counts.pendingSuppliers],
    ["Products", data.counts.products],
    ["Open RFQs", data.counts.openRfqs],
    ["Supplier offers", data.counts.offers],
    ["Quotations sent", data.counts.quotations],
    ["Active orders", data.counts.activeOrders],
    ["Completed orders", data.counts.completedOrders],
    ["Pending dispatches", data.counts.pendingDispatches],
  ];
  return (
    <div className="grid gap-6">
      <h1 className="font-display text-4xl text-navy">Dashboard</h1>
      {data.includesDemonstrationData ? (
        <p className="rounded-2xl border border-gold/50 bg-white px-4 py-3 text-sm">
          Demonstration records are included in these figures.
        </p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <Card key={String(label)} className="rounded-2xl p-4">
            <p className="text-sm text-mute">{label}</p>
            <p className="mt-2 font-display text-3xl text-navy">{value}</p>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Chart
          title="Monthly RFQs"
          data={data.charts.monthlyRfqs}
          x="month"
          y="count"
          empty="No enquiries recorded yet."
        />
        <Chart
          title="Order status"
          data={data.charts.orderStatus}
          x="status"
          y="count"
          empty="No orders recorded yet."
        />
        <Chart
          title="Product demand (MT)"
          data={data.charts.demand.map((item) => ({ ...item, quantity: Number(item.quantity) }))}
          x="name"
          y="quantity"
          empty="No product demand recorded yet."
        />
        <Chart
          title="Sales by month"
          data={data.charts.sales.map((item) => ({
            name: `${item.month} ${item.currency}`,
            total: Number(item.total),
          }))}
          x="name"
          y="total"
          empty="No sales recorded yet."
        />
      </div>
      <section className="rounded-2xl bg-white p-5">
        <h2 className="font-display text-2xl text-navy">Enquiry conversion</h2>
        <p className="mt-2 text-sm text-mute">
          {data.charts.conversion.orders} orders from {data.charts.conversion.rfqs} submitted enquiries (
          {Math.round(data.charts.conversion.rate * 1000) / 10}%).
        </p>
        <h3 className="mt-6 font-display text-xl text-navy">Supplier performance</h3>
        <div className="mt-3 overflow-x-auto">
          {data.charts.supplierPerformance.length ? (
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Offers</th>
                  <th>Accepted</th>
                  <th>Completed</th>
                </tr>
              </thead>
              <tbody>
                {data.charts.supplierPerformance.map((row) => (
                  <tr key={row.supplier} className="border-t border-line">
                    <td className="py-2">{row.supplier}</td>
                    <td>{row.offers}</td>
                    <td>{row.accepted}</td>
                    <td>{row.completed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <Empty>No supplier activity recorded yet.</Empty>
          )}
        </div>
      </section>
    </div>
  );
}

function Chart({
  title,
  data,
  x,
  y,
  empty,
}: {
  title: string;
  data: Array<Record<string, string | number>>;
  x: string;
  y: string;
  empty: string;
}) {
  return (
    <section className="rounded-2xl bg-white p-4">
      <h2 className="font-display text-xl text-navy">{title}</h2>
      {data.length ? (
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey={x} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey={y} fill="#142B43" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="mt-6 text-sm text-mute">{empty}</p>
      )}
    </section>
  );
}

export function AdminSection({ section }: { section: string }) {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const path = pathFor(section);
    if (!path) return;
    api<unknown>(path)
      .then((result) => {
        const list = Array.isArray(result) ? result : (result as { data?: Array<Record<string, unknown>> })?.data || [];
        setRows(list as Array<Record<string, unknown>>);
      })
      .catch(() => setRows([]));
  }, [section]);

  return (
    <div className="grid gap-5">
      <h1 className="font-display text-4xl text-navy">{labelFor(section)}</h1>
      {section === "settings" ? <SettingsForm /> : null}
      {section === "products" ? <ProductForm onSaved={setMessage} /> : null}
      {section === "grades" ? <GradeDesk /> : null}
      {section === "batches" ? <BatchForm onSaved={setMessage} /> : null}
      {section === "documents" ? <DocumentForm onSaved={setMessage} /> : null}
      {section === "users" ? <UserForm onSaved={setMessage} /> : null}
      {section === "crm" ? <CrmForm onSaved={setMessage} /> : null}
      {section === "reports" ? <Reports /> : null}
      {message ? <p className="text-sm text-navy">{message}</p> : null}
      {section === "grades" ? null : (
        <div className="overflow-x-auto rounded-2xl bg-white">
          <table className="w-full text-left text-sm">
            <tbody>
              {rows.map((row) => (
                <tr key={String(row.id)} className="border-t border-line">
                  <td className="px-4 py-3">
                    {section === "rfqs" ? (
                      <Link className="text-navy underline" href={`/admin/rfqs/${row.id}`}>
                        {String(row.reference)}
                      </Link>
                    ) : (
                      <span>
                        {String(
                          row.reference ||
                            row.legalName ||
                            row.name ||
                            row.title ||
                            row.subject ||
                            row.email ||
                            row.fileName ||
                            row.key ||
                            row.batchCode ||
                            "",
                        )}
                      </span>
                    )}
                    {row.status ? (
                      <span className="ml-2">
                        <Badge value={String(row.status)} />
                      </span>
                    ) : null}
                    {row.isDemonstration ? (
                      <span className="ml-2">
                        <Badge value="DEMONSTRATION" />
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {section === "buyers" && row.status === "PENDING" ? (
                      <Decision id={String(row.id)} kind="buyers" />
                    ) : null}
                    {section === "suppliers" && row.status === "PENDING" ? (
                      <Decision id={String(row.id)} kind="suppliers" />
                    ) : null}
                    {section === "inventory" && row.status === "PENDING_REVIEW" ? (
                      <Decision id={String(row.id)} kind="listings" />
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && section !== "settings" && section !== "reports" && section !== "grades" ? (
            <Empty>Nothing recorded yet.</Empty>
          ) : null}
        </div>
      )}
    </div>
  );
}

function pathFor(section: string) {
  const map: Record<string, string> = {
    buyers: "/admin/buyers",
    suppliers: "/admin/suppliers",
    products: "/admin/products?pageSize=100",
    grades: "/admin/grades",
    categories: "/admin/categories",
    specifications: "/admin/specifications",
    batches: "/admin/batches",
    inventory: "/admin/inventory",
    rfqs: "/admin/rfqs",
    assignments: "/admin/assignments",
    offers: "/admin/offers",
    quotations: "/admin/quotations",
    orders: "/admin/orders",
    "purchase-orders": "/admin/purchase-orders",
    shipments: "/admin/shipments",
    documents: "/documents",
    crm: "/admin/crm",
    users: "/admin/users",
    roles: "/admin/roles",
  };
  return map[section];
}

function labelFor(section: string) {
  return section.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function Decision({ id, kind }: { id: string; kind: "buyers" | "suppliers" | "listings" }) {
  const base = kind === "listings" ? `/admin/listings/${id}` : `/admin/${kind}/${id}`;
  return (
    <span className="inline-flex gap-2">
      <Button size="sm" onClick={() => api(`${base}/approve`, { method: "POST", body: "{}" })}>
        Approve
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          api(`${base}/reject`, {
            method: "POST",
            body: JSON.stringify({
              reason: "Does not meet the information required for approval.",
              notes: "Does not meet the information required for approval.",
            }),
          })
        }
      >
        Reject
      </Button>
    </span>
  );
}

function ProductForm({ onSaved }: { onSaved: (value: string) => void }) {
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/admin/products", {
      method: "POST",
      body: JSON.stringify({ ...Object.fromEntries(form.entries()), isPublished: true }),
    });
    onSaved("Product saved.");
    event.currentTarget.reset();
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-2 rounded-2xl bg-white p-4 md:grid-cols-4">
      <Field name="name" required placeholder="Name" aria-label="Name" />
      <Field name="summary" required placeholder="Summary" aria-label="Summary" />
      <Field name="description" required placeholder="Description" aria-label="Description" />
      <Button type="submit">Add product</Button>
    </form>
  );
}

function UserForm({ onSaved }: { onSaved: (value: string) => void }) {
  const [roles, setRoles] = useState<Array<{ id: string; name: string }>>([]);
  useEffect(() => {
    api<Array<{ id: string; name: string }>>("/admin/roles")
      .then(setRoles)
      .catch(() => setRoles([]));
  }, []);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/admin/users", {
      method: "POST",
      body: JSON.stringify({
        email: form.get("email"),
        fullName: form.get("fullName"),
        password: form.get("password"),
        roleIds: [form.get("roleId")],
      }),
    });
    onSaved("Staff account created.");
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-2 rounded-2xl bg-white p-4 md:grid-cols-5">
      <Field name="fullName" required placeholder="Name" aria-label="Name" />
      <Field name="email" type="email" required placeholder="Email" aria-label="Email" />
      <Field name="password" type="password" required placeholder="Password" aria-label="Password" />
      <select name="roleId" className="h-11 rounded-xl border border-line px-3 text-sm">
        {roles
          .filter((role) => !["BUYER", "SUPPLIER"].includes(role.name))
          .map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
      </select>
      <Button type="submit">Add staff</Button>
    </form>
  );
}

function CrmForm({ onSaved }: { onSaved: (value: string) => void }) {
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/admin/crm", { method: "POST", body: JSON.stringify(Object.fromEntries(form.entries())) });
    onSaved("Follow-up saved.");
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-2 rounded-2xl bg-white p-4 md:grid-cols-4">
      <select name="type" className="h-11 rounded-xl border border-line px-3 text-sm">
        <option>NOTE</option>
        <option>CALL</option>
        <option>EMAIL</option>
        <option>FOLLOW_UP</option>
        <option>MEETING</option>
      </select>
      <Field name="subject" required placeholder="Subject" aria-label="Subject" />
      <Field name="dueAt" type="date" aria-label="Due" />
      <Button type="submit">Add follow-up</Button>
    </form>
  );
}

function SettingsForm() {
  const [value, setValue] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  useEffect(() => {
    api<Record<string, string>>("/admin/settings")
      .then((settings) => setValue(settings || {}))
      .catch(() => setValue({}));
  }, []);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = { ...value, ...Object.fromEntries(form.entries()) };
    await api("/admin/settings", { method: "PATCH", body: JSON.stringify(next) });
    setMessage("Company settings saved. Empty contact fields stay unpublished.");
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl bg-white p-5 md:grid-cols-2">
      {["companyName", "address", "phone", "whatsapp", "email", "mapEmbedUrl"].map((key) => (
        <Field key={key} name={key} defaultValue={value[key] || ""} placeholder={key} aria-label={key} />
      ))}
      <label className="flex items-center gap-2 text-sm">
        <input
          name="legalReviewPending"
          type="checkbox"
          defaultChecked={String(value.legalReviewPending) !== "false"}
        />{" "}
        Legal pages still need counsel review
      </label>
      <Button type="submit">Save settings</Button>
      {message ? <p className="text-sm text-navy md:col-span-2">{message}</p> : null}
    </form>
  );
}

function Reports() {
  return (
    <div className="flex flex-wrap gap-2">
      {["rfqs", "orders", "offers"].map((type) => (
        <Button key={type} variant="outline" onClick={() => downloadCsv(type)}>
          Export {type}
        </Button>
      ))}
    </div>
  );
}

async function downloadCsv(type: string) {
  const response = await fetch(`/api/v1/admin/reports/export?type=${type}`, {
    credentials: "include",
    headers: { "X-Lakshmi-Request": "1" },
  });
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${type}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

type Match = {
  listingId: string;
  supplier: string;
  supplierCompanyId: string;
  availableMt: string;
  pricePerMt: string | null;
  currency: string;
  eligible: boolean;
  warnings: Array<{ message: string }>;
  blockers: Array<{ message: string }>;
  isDemonstration: boolean;
};
type Offer = {
  id: string;
  pricePerMt: string;
  currency: string;
  quantityMt: string;
  status: string;
  supplierCompany?: { legalName: string };
};
type RfqDetail = {
  id: string;
  reference: string;
  status: string;
  companyName: string;
  email: string;
  quantityMt: string;
  quantityUnit?: string | null;
  grade?: string | null;
  sio2Requirement?: string | null;
  fe2o3Requirement?: string | null;
  ecRequirement?: string | null;
  meshSize?: string | null;
  micronSize?: string | null;
  packaging?: string | null;
  additionalInfo?: string | null;
  deliveryLocation?: string | null;
  destinationPort?: string | null;
  incoterm?: string | null;
  items: Array<{ product: { name: string } }>;
  offers?: Offer[];
};

export function RfqDesk({ id }: { id: string }) {
  const [rfq, setRfq] = useState<RfqDetail | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function load() {
    const [detail, found, offerRows] = await Promise.all([
      api<RfqDetail>(`/admin/rfqs/${id}`),
      api<Match[]>(`/admin/rfqs/${id}/matches`),
      api<Offer[]>(`/admin/offers?rfqId=${id}`),
    ]);
    setRfq(detail);
    setMatches(found);
    setOffers(offerRows);
  }
  useEffect(() => {
    load().catch(() => setError("This enquiry could not be loaded."));
  }, [id]);

  async function assign() {
    await api(`/admin/rfqs/${id}/assign`, { method: "POST", body: JSON.stringify({ supplierCompanyIds: selected }) });
    setMessage("Suppliers assigned.");
    await load();
  }
  async function quote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const created = await api<{ id: string }>("/admin/quotations", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      await api(`/admin/quotations/${created.id}/send`, { method: "POST" });
      setMessage("Quotation sent to the buyer. Procurement price and margin were not included.");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send the quotation");
    }
  }
  if (!rfq) return <p className="text-sm text-mute">{error || "Loading enquiry…"}</p>;
  return (
    <div className="grid gap-8">
      <div>
        <p className="text-xs tracking-[0.18em] text-gold">{rfq.reference}</p>
        <h1 className="mt-2 font-display text-4xl text-navy">{rfq.items[0]?.product.name}</h1>
        <p className="mt-2 text-sm text-mute">
          {rfq.companyName} · {rfq.email} · {quantityLabel(rfq.quantityMt, rfq.quantityUnit)} ·{" "}
          <Badge value={rfq.status} />
        </p>
        <p className="mt-3 text-sm">
          Grade {rfq.grade || "—"} · mesh {rfq.meshSize || "not stated"} · microns {rfq.micronSize || "not stated"} ·
          packaging {rfq.packaging || "not stated"} · SiO2 {rfq.sio2Requirement || "—"} · Fe2O3{" "}
          {rfq.fe2o3Requirement || "—"} · EC {rfq.ecRequirement || "—"} ·{" "}
          {rfq.deliveryLocation || "delivery not stated"} · {rfq.destinationPort || "port not stated"} ·{" "}
          {rfq.incoterm || "incoterm not stated"}
        </p>
        {rfq.additionalInfo ? (
          <p className="mt-2 text-sm text-mute">Additional specifications: {rfq.additionalInfo}</p>
        ) : null}
      </div>
      <section>
        <h2 className="font-display text-2xl text-navy">Matching suppliers</h2>
        <div className="mt-3 grid gap-2">
          {matches.map((match) => (
            <label key={match.listingId} className="flex items-start gap-3 rounded-2xl bg-white p-4 text-sm">
              <input
                type="checkbox"
                checked={selected.includes(match.supplierCompanyId)}
                onChange={(event) =>
                  setSelected((current) =>
                    event.target.checked
                      ? [...current, match.supplierCompanyId]
                      : current.filter((item) => item !== match.supplierCompanyId),
                  )
                }
              />
              <span>
                <strong>{match.supplier}</strong> · available {tonnes(match.availableMt)} ·{" "}
                {match.pricePerMt ? money(match.pricePerMt, match.currency) : "no expected price"}
                {match.isDemonstration ? " · demonstration" : ""}
                <span className="mt-1 block text-mute">
                  {match.eligible ? "Eligible" : match.blockers.map((item) => item.message).join(", ")}{" "}
                  {match.warnings.map((item) => item.message).join(", ")}
                </span>
              </span>
            </label>
          ))}
          {!matches.length ? <Empty>No listings for this product yet.</Empty> : null}
        </div>
        <Button className="mt-3" onClick={assign} disabled={!selected.length}>
          Assign selected suppliers
        </Button>
      </section>
      <section>
        <h2 className="font-display text-2xl text-navy">Compare offers</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="px-4 py-3">Supplier</th>
                <th>Price / MT</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => (
                <tr key={offer.id} className="border-t border-line">
                  <td className="px-4 py-3">{offer.supplierCompany?.legalName}</td>
                  <td>{money(offer.pricePerMt, offer.currency)}</td>
                  <td>{tonnes(offer.quantityMt)}</td>
                  <td>
                    <Badge value={offer.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!offers.length ? <Empty>No offers yet.</Empty> : null}
        </div>
      </section>
      <form onSubmit={quote} className="grid gap-3 rounded-2xl bg-white p-5 md:grid-cols-2">
        <h2 className="font-display text-2xl text-navy md:col-span-2">Buyer quotation</h2>
        <select name="offerId" required className="h-11 rounded-xl border border-line px-3 text-sm md:col-span-2">
          <option value="">Use supplier offer</option>
          {offers
            .filter((offer) => ["SUBMITTED", "REVISED"].includes(offer.status))
            .map((offer) => (
              <option key={offer.id} value={offer.id}>
                {offer.supplierCompany?.legalName} · {money(offer.pricePerMt, offer.currency)}
              </option>
            ))}
        </select>
        <Field name="sellingPricePerMt" required placeholder="Selling price per MT" aria-label="Selling price" />
        <Field name="procurementPricePerMt" placeholder="Override procurement price" aria-label="Procurement price" />
        <Field name="packagingAmount" placeholder="Packaging amount" aria-label="Packaging" />
        <Field name="freightAmount" placeholder="Transportation amount" aria-label="Transportation" />
        <Field name="taxRate" placeholder="Tax percent" aria-label="Tax rate" />
        <select name="incoterm" className="h-11 rounded-xl border border-line px-3 text-sm">
          <option value="">Incoterm</option>
          {incoterms.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <Field name="validUntil" required type="date" aria-label="Valid until" />
        <Area
          name="commercialTerms"
          required
          placeholder="Commercial terms"
          aria-label="Commercial terms"
          className="md:col-span-2"
        />
        <Area
          name="deliveryTerms"
          required
          placeholder="Delivery terms"
          aria-label="Delivery terms"
          className="md:col-span-2"
        />
        {error ? <p className="text-sm text-red-700 md:col-span-2">{error}</p> : null}
        <Button type="submit">Create and send quotation</Button>
      </form>
      {message ? <p className="text-sm text-navy">{message}</p> : null}
    </div>
  );
}
