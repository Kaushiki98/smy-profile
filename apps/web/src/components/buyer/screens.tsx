"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { money, quantityLabel, tonnes } from "@/lib/utils";
import { Badge, Empty } from "@/components/portal/shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Area, Field } from "@/components/ui/field";
import { currencies, incoterms, packagingOptions } from "@/lib/places";

type Rfq = {
  id: string;
  reference: string;
  status: string;
  quantityMt: string;
  quantityUnit?: string | null;
  grade?: string | null;
  meshSize?: string | null;
  micronSize?: string | null;
  packaging?: string | null;
  deliveryLocation?: string | null;
  additionalInfo?: string | null;
  companyName: string;
  items?: Array<{ product?: { name?: string; id?: string } }>;
  quotations?: Array<{ id: string; reference: string; status: string; sellingTotal?: string; currency?: string }>;
};
type Quote = {
  id: string;
  reference: string;
  status: string;
  currency: string;
  sellingPricePerMt: string;
  quantityMt: string;
  packagingAmount: string;
  freightAmount: string;
  taxAmount: string;
  sellingTotal: string;
  incoterm?: string | null;
  commercialTerms?: string | null;
  deliveryTerms?: string | null;
  validUntil?: string | null;
  items?: Array<{ description: string }>;
  rfq?: { reference: string };
};
type Order = {
  id: string;
  reference: string;
  status: string;
  productName: string;
  quantityMt: string;
  currency: string;
  sellingTotal: string;
  shipments?: Array<{ id: string; status: string; trackingRef?: string | null; carrier?: string | null }>;
};

export function BuyerDashboard() {
  const [data, setData] = useState<{
    counts: Record<string, number>;
    recent: Array<{ id: string; title: string; body: string }>;
  } | null>(null);
  useEffect(() => {
    api<NonNullable<typeof data>>("/buyer/dashboard")
      .then(setData)
      .catch(() => setData(null));
  }, []);
  if (!data) return <p className="text-sm text-mute">Loading dashboard…</p>;
  const cards = [
    ["Active RFQs", data.counts.activeRfqs],
    ["Pending quotations", data.counts.pendingQuotations],
    ["Received quotations", data.counts.receivedQuotations],
    ["Confirmed orders", data.counts.confirmedOrders],
    ["Pending actions", data.counts.pendingActions],
  ];
  return (
    <div className="grid gap-6">
      <h1 className="font-display text-4xl text-navy">Buyer dashboard</h1>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <Card key={String(label)} className="rounded-2xl p-4">
            <p className="text-sm text-mute">{label}</p>
            <p className="mt-2 font-display text-3xl text-navy">{value}</p>
          </Card>
        ))}
      </div>
      <section>
        <h2 className="font-display text-2xl text-navy">Recent activity</h2>
        <div className="mt-3 grid gap-2">
          {data.recent.length ? (
            data.recent.map((item) => (
              <Card key={item.id} className="rounded-2xl p-4 shadow-none">
                <p className="font-medium text-navy">{item.title}</p>
                <p className="text-sm text-mute">{item.body}</p>
              </Card>
            ))
          ) : (
            <Empty>No activity yet.</Empty>
          )}
        </div>
      </section>
    </div>
  );
}

export function BuyerProfile() {
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    api<Record<string, unknown>>("/portal/profile")
      .then(setProfile)
      .catch(() => setProfile(null));
  }, []);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const updated = await api("/portal/profile", {
      method: "PATCH",
      body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    setProfile(updated as Record<string, unknown>);
    setMessage("Profile updated.");
  }
  async function password(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword: form.get("currentPassword"), newPassword: form.get("newPassword") }),
    });
    setMessage("Password updated. Sign in again.");
  }
  if (!profile) return <p className="text-sm text-mute">Loading profile…</p>;
  const company = profile as {
    legalName?: string;
    website?: string;
    businessType?: string;
    country?: string;
    addresses?: Array<{ id: string; line1: string; city?: string }>;
    contacts?: Array<{ id: string; name: string; email?: string }>;
  };
  return (
    <div className="grid gap-8">
      <h1 className="font-display text-4xl text-navy">Profile</h1>
      {message ? <p className="text-sm text-navy">{message}</p> : null}
      <form onSubmit={save} className="grid gap-3 rounded-2xl bg-white p-5">
        <Field name="legalName" defaultValue={company.legalName} aria-label="Company name" />
        <Field name="businessType" defaultValue={company.businessType} aria-label="Business type" />
        <Field name="website" defaultValue={company.website} aria-label="Website" />
        <Field name="country" defaultValue={company.country} aria-label="Country" />
        <Button type="submit">Save company details</Button>
      </form>
      <section>
        <h2 className="font-display text-2xl text-navy">Addresses</h2>
        <AddressEditor rows={company.addresses || []} />
      </section>
      <section>
        <h2 className="font-display text-2xl text-navy">Contacts</h2>
        <ContactEditor rows={company.contacts || []} />
      </section>
      <form onSubmit={password} className="grid gap-3 rounded-2xl bg-white p-5">
        <h2 className="font-display text-2xl text-navy">Password</h2>
        <Field
          name="currentPassword"
          type="password"
          required
          placeholder="Current password"
          aria-label="Current password"
        />
        <Field name="newPassword" type="password" required placeholder="New password" aria-label="New password" />
        <Button type="submit">Update password</Button>
      </form>
    </div>
  );
}

function AddressEditor({ rows }: { rows: Array<{ id: string; line1: string; city?: string }> }) {
  const [list, setList] = useState(rows);
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const created = await api<{ id: string; line1: string; city?: string }>("/portal/addresses", {
      method: "POST",
      body: JSON.stringify({ line1: form.get("line1"), city: form.get("city"), country: form.get("country") }),
    });
    setList((current) => [...current, created]);
    event.currentTarget.reset();
  }
  return (
    <div className="mt-3 grid gap-3">
      {list.map((row) => (
        <p key={row.id} className="rounded-2xl bg-white px-4 py-3 text-sm">
          {row.line1}
          {row.city ? `, ${row.city}` : ""}
        </p>
      ))}
      <form onSubmit={add} className="grid gap-2 rounded-2xl bg-white p-4 sm:grid-cols-4">
        <Field name="line1" required placeholder="Address" aria-label="Address" />
        <Field name="city" placeholder="City" aria-label="City" />
        <Field name="country" placeholder="Country" aria-label="Country" />
        <Button type="submit">Add address</Button>
      </form>
    </div>
  );
}

function ContactEditor({ rows }: { rows: Array<{ id: string; name: string; email?: string }> }) {
  const [list, setList] = useState(rows);
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const created = await api<{ id: string; name: string; email?: string }>("/portal/contacts", {
      method: "POST",
      body: JSON.stringify({ name: form.get("name"), email: form.get("email"), phone: form.get("phone") }),
    });
    setList((current) => [...current, created]);
    event.currentTarget.reset();
  }
  return (
    <div className="mt-3 grid gap-3">
      {list.map((row) => (
        <p key={row.id} className="rounded-2xl bg-white px-4 py-3 text-sm">
          {row.name} {row.email ? `· ${row.email}` : ""}
        </p>
      ))}
      <form onSubmit={add} className="grid gap-2 rounded-2xl bg-white p-4 sm:grid-cols-4">
        <Field name="name" required placeholder="Name" aria-label="Name" />
        <Field name="email" placeholder="Email" aria-label="Email" />
        <Field name="phone" placeholder="Phone" aria-label="Phone" />
        <Button type="submit">Add contact</Button>
      </form>
    </div>
  );
}

export function BuyerRfqs() {
  const [rows, setRows] = useState<Rfq[] | null>(null);
  useEffect(() => {
    api<Rfq[]>("/buyer/rfqs")
      .then(setRows)
      .catch(() => setRows([]));
  }, []);
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl text-navy">RFQs</h1>
        <Button asChild>
          <Link href="/buyer/rfqs/new">Create RFQ</Link>
        </Button>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="text-mute">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {(rows || []).map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="px-4 py-3">
                  <Link className="text-navy underline" href={`/buyer/rfqs/${row.id}`}>
                    {row.reference}
                  </Link>
                </td>
                <td>{row.items?.[0]?.product?.name}</td>
                <td>{row.meshSize || row.grade || "—"}</td>
                <td>{quantityLabel(row.quantityMt, row.quantityUnit)}</td>
                <td>
                  <Badge value={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows && !rows.length ? <Empty>No enquiries yet.</Empty> : null}
      </div>
    </div>
  );
}

export function BuyerRfqForm() {
  const [products, setProducts] = useState<Array<{ id: string; name: string }>>([]);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  useEffect(() => {
    api<{ data: Array<{ id: string; name: string }> }>("/products?pageSize=50").then((result) =>
      setProducts(result.data),
    );
  }, []);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const profile = await api<{ legalName: string; users?: Array<{ email: string; fullName: string }> }>(
        "/portal/profile",
      );
      const created = await api<{ id: string; reference: string }>("/buyer/rfqs", {
        method: "POST",
        body: JSON.stringify({
          ...Object.fromEntries(form.entries()),
          contactName: profile.users?.[0]?.fullName || "Buyer",
          companyName: profile.legalName,
          email: profile.users?.[0]?.email,
        }),
      });
      await api(`/buyer/rfqs/${created.id}/submit`, { method: "POST" });
      const file = form.get("file");
      if (file instanceof File && file.size) {
        const upload = new FormData();
        upload.set("file", file);
        await api(`/buyer/rfqs/${created.id}/documents`, { method: "POST", body: upload });
      }
      setDone(created.reference);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit");
    }
  }
  if (done) return <p className="text-navy">Submitted {done}.</p>;
  return (
    <form onSubmit={onSubmit} className="grid max-w-3xl gap-3">
      <h1 className="font-display text-4xl text-navy">New RFQ</h1>
      <select
        name="productId"
        required
        className="h-11 rounded-xl border border-line bg-white px-3 text-sm"
        defaultValue=""
      >
        <option value="" disabled>
          Product
        </option>
        {products.map((product) => (
          <option key={product.id} value={product.id}>
            {product.name}
          </option>
        ))}
      </select>
      <Field name="grade" placeholder="Grade" aria-label="Grade" />
      <select
        name="quantityUnit"
        aria-label="Quantity unit"
        className="h-11 rounded-xl border border-line bg-white px-3 text-sm"
        defaultValue="MT"
      >
        <option value="MT">Metric tonnes</option>
        <option value="KG">Kilograms</option>
      </select>
      <Field
        name="quantityMt"
        required
        type="number"
        min="0.001"
        step="0.001"
        placeholder="Quantity"
        aria-label="Quantity"
      />
      <Field name="sio2Requirement" placeholder="SiO2 requirement" aria-label="SiO2" />
      <Field name="fe2o3Requirement" placeholder="Fe2O3 requirement" aria-label="Fe2O3" />
      <Field name="ecRequirement" placeholder="EC requirement" aria-label="EC" />
      <Field name="meshSize" placeholder="Mesh or size" aria-label="Mesh" />
      <Field name="micronSize" placeholder="Approximate microns" aria-label="Approximate microns" />
      <select name="packaging" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
        {packagingOptions.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <select name="currency" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
        {currencies.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <select name="incoterm" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
        <option value="">Incoterm</option>
        {incoterms.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <Field name="deliveryLocation" placeholder="Delivery location" aria-label="Delivery location" />
      <Field name="destinationPort" placeholder="Destination port" aria-label="Destination port" />
      <Field name="requiredDeliveryDate" type="date" aria-label="Required delivery date" />
      <Area name="additionalInfo" placeholder="Additional information" aria-label="Additional information" />
      <input name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <Button type="submit">Submit RFQ</Button>
    </form>
  );
}

export function BuyerRfqDetail({ id }: { id: string }) {
  const [row, setRow] = useState<Rfq | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Rfq>(`/buyer/rfqs/${id}`)
      .then(setRow)
      .catch(() => setError("Enquiry not found"));
  }, [id]);
  if (error) return <p>{error}</p>;
  if (!row) return <p className="text-sm text-mute">Loading…</p>;
  return (
    <div className="grid gap-4">
      <h1 className="font-display text-4xl text-navy">{row.reference}</h1>
      <Badge value={row.status} />
      <p className="text-sm text-mute">
        {row.items?.[0]?.product?.name} · {row.grade || "grade not stated"} · mesh {row.meshSize || "not stated"} ·{" "}
        {row.micronSize ? `about ${row.micronSize} microns` : "microns not stated"} ·{" "}
        {quantityLabel(row.quantityMt, row.quantityUnit)} · {row.packaging || "packaging not stated"} ·{" "}
        {row.deliveryLocation || "delivery not stated"}
      </p>
      {row.additionalInfo ? <p className="text-sm text-mute">Additional specifications: {row.additionalInfo}</p> : null}
      {["DRAFT", "SUBMITTED", "UNDER_REVIEW", "ASSIGNED"].includes(row.status) ? (
        <Button
          onClick={async () => {
            await api(`/buyer/rfqs/${id}/cancel`, { method: "POST" });
            setRow({ ...row, status: "CANCELLED" });
          }}
        >
          Cancel RFQ
        </Button>
      ) : null}
      <div className="grid gap-2">
        {(row.quotations || []).map((quote) => (
          <Link key={quote.id} href={`/buyer/quotations/${quote.id}`} className="rounded-2xl bg-white p-4">
            {quote.reference} · <Badge value={quote.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}

export function BuyerQuotes() {
  const [rows, setRows] = useState<Quote[] | null>(null);
  useEffect(() => {
    api<Quote[]>("/buyer/quotations")
      .then(setRows)
      .catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Quotations</h1>
      <div className="mt-6 grid gap-3">
        {(rows || []).map((row) => (
          <Link key={row.id} href={`/buyer/quotations/${row.id}`} className="rounded-2xl bg-white p-4">
            <span className="font-medium text-navy">{row.reference}</span> <Badge value={row.status} />
            <p className="mt-2 text-sm">{money(row.sellingTotal, row.currency)}</p>
          </Link>
        ))}
        {rows && !rows.length ? <Empty>No quotations yet.</Empty> : null}
      </div>
    </div>
  );
}

export function BuyerQuoteDetail({ id }: { id: string }) {
  const [row, setRow] = useState<Quote | null>(null);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    api<Quote>(`/buyer/quotations/${id}`).then(setRow);
  }, [id]);
  async function act(action: "accept" | "reject" | "revision") {
    const result = await api<{ reference?: string }>(`/buyer/quotations/${id}/${action}`, {
      method: "POST",
      body: JSON.stringify({ note }),
    });
    setMessage(action === "accept" ? `Accepted. Sales order ${result.reference || "created"}.` : "Response recorded.");
    const fresh = await api<Quote>(`/buyer/quotations/${id}`);
    setRow(fresh);
  }
  if (!row) return <p className="text-sm text-mute">Loading…</p>;
  return (
    <div className="grid max-w-3xl gap-4">
      <h1 className="font-display text-4xl text-navy">{row.reference}</h1>
      <Badge value={row.status} />
      <dl className="grid gap-2 rounded-2xl bg-white p-5 text-sm">
        <div className="flex justify-between">
          <dt>Material</dt>
          <dd>{row.items?.[0]?.description}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Quantity</dt>
          <dd>{tonnes(row.quantityMt)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Price / MT</dt>
          <dd>{money(row.sellingPricePerMt, row.currency)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Packaging</dt>
          <dd>{money(row.packagingAmount, row.currency)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Transportation</dt>
          <dd>{money(row.freightAmount, row.currency)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Tax</dt>
          <dd>{money(row.taxAmount, row.currency)}</dd>
        </div>
        <div className="flex justify-between font-medium">
          <dt>Total</dt>
          <dd>{money(row.sellingTotal, row.currency)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Incoterm</dt>
          <dd>{row.incoterm || "—"}</dd>
        </div>
        <div>
          <dt className="text-mute">Commercial terms</dt>
          <dd className="mt-1 whitespace-pre-wrap">{row.commercialTerms}</dd>
        </div>
        <div>
          <dt className="text-mute">Delivery terms</dt>
          <dd className="mt-1 whitespace-pre-wrap">{row.deliveryTerms}</dd>
        </div>
      </dl>
      <Button variant="outline" onClick={() => downloadFile(`/buyer/quotations/${id}/pdf`, `${row.reference}.pdf`)}>
        Download quotation PDF
      </Button>
      {row.status === "SENT" ? (
        <div className="grid gap-3">
          <Area
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Note for acceptance, rejection or revision"
            aria-label="Note"
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => act("accept")}>Accept quotation</Button>
            <Button variant="outline" onClick={() => act("revision")}>
              Request revision
            </Button>
            <Button variant="ghost" onClick={() => act("reject")}>
              Reject
            </Button>
          </div>
        </div>
      ) : null}
      {message ? <p className="text-sm text-navy">{message}</p> : null}
    </div>
  );
}

export function BuyerOrders() {
  const [rows, setRows] = useState<Order[] | null>(null);
  useEffect(() => {
    api<Order[]>("/buyer/orders")
      .then(setRows)
      .catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Orders</h1>
      <div className="mt-6 grid gap-3">
        {(rows || []).map((row) => (
          <Link key={row.id} className="rounded-2xl bg-white p-4" href={`/buyer/orders/${row.id}`}>
            <span className="text-navy">{row.reference}</span> <Badge value={row.status} />
            <p className="mt-2 text-sm">
              {row.productName} · {tonnes(row.quantityMt)} · {money(row.sellingTotal, row.currency)}
            </p>
          </Link>
        ))}
        {rows && !rows.length ? <Empty>No confirmed orders yet.</Empty> : null}
      </div>
    </div>
  );
}

export function BuyerOrderDetail({ id }: { id: string }) {
  const [row, setRow] = useState<
    (Order & { payments?: Array<{ id: string; amount: string; currency: string; status: string }> }) | null
  >(null);
  useEffect(() => {
    api<NonNullable<typeof row>>(`/buyer/orders/${id}`).then(setRow);
  }, [id]);
  if (!row) return <p className="text-sm text-mute">Loading…</p>;
  return (
    <div className="grid gap-4">
      <h1 className="font-display text-4xl text-navy">{row.reference}</h1>
      <Badge value={row.status} />
      <p>
        {row.productName} · {tonnes(row.quantityMt)} · {money(row.sellingTotal, row.currency)}
      </p>
      <h2 className="font-display text-2xl text-navy">Dispatch</h2>
      {(row.shipments || []).length ? (
        row.shipments?.map((shipment) => (
          <p key={shipment.id} className="rounded-2xl bg-white p-4 text-sm">
            {shipment.status} {shipment.carrier || ""} {shipment.trackingRef || ""}
          </p>
        ))
      ) : (
        <Empty>No dispatch update yet.</Empty>
      )}
    </div>
  );
}

export function DocumentCentre() {
  const [rows, setRows] = useState<Array<{ id: string; fileName: string; category: string }> | null>(null);
  useEffect(() => {
    api<Array<{ id: string; fileName: string; category: string }>>("/documents")
      .then(setRows)
      .catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Documents</h1>
      <div className="mt-6 grid gap-2">
        {(rows || []).map((row) => (
          <button
            key={row.id}
            className="rounded-2xl bg-white px-4 py-3 text-left text-sm"
            onClick={() => downloadFile(`/documents/${row.id}/download`, row.fileName)}
          >
            {row.fileName} · {row.category}
          </button>
        ))}
        {rows && !rows.length ? <Empty>No documents shared with this account yet.</Empty> : null}
      </div>
    </div>
  );
}

async function downloadFile(path: string, filename: string) {
  const response = await fetch(`/api/v1${path}`, { credentials: "include", headers: { "X-Lakshmi-Request": "1" } });
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
