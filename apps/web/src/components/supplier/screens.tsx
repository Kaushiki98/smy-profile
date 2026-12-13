"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { money, tonnes } from "@/lib/utils";
import { Badge, Empty } from "@/components/portal/shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Area, Field } from "@/components/ui/field";
import { currencies, packagingOptions } from "@/lib/places";
import { DocumentCentre } from "@/components/buyer/screens";

export function SupplierDashboard() {
  const [data, setData] = useState<{ verificationStatus: string; counts: Record<string, number | string> } | null>(
    null,
  );
  useEffect(() => {
    api<NonNullable<typeof data>>("/supplier/dashboard")
      .then(setData)
      .catch(() => setData(null));
  }, []);
  if (!data) return <p className="text-sm text-mute">Loading dashboard…</p>;
  const cards = [
    ["Verification", data.verificationStatus],
    ["Materials", data.counts.materials],
    ["Available stock", `${data.counts.availableStockMt} MT`],
    ["Assigned RFQs", data.counts.assignedRfqs],
    ["Submitted offers", data.counts.submittedOffers],
    ["Pending orders", data.counts.pendingOrders],
    ["Completed orders", data.counts.completedOrders],
  ];
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Supplier dashboard</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <Card key={String(label)} className="rounded-2xl p-4">
            <p className="text-sm text-mute">{label}</p>
            <p className="mt-2 font-display text-2xl text-navy">{String(value)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SupplierProfile() {
  const [message, setMessage] = useState("");
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/portal/profile", { method: "PATCH", body: JSON.stringify(Object.fromEntries(form.entries())) });
    setMessage("Profile saved.");
  }
  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = new FormData(event.currentTarget).get("file");
    if (!(file instanceof File) || !file.size) return;
    const body = new FormData();
    body.set("file", file);
    await api("/supplier/verification", { method: "POST", body });
    setMessage("Verification document uploaded.");
  }
  return (
    <div className="grid max-w-3xl gap-6">
      <h1 className="font-display text-4xl text-navy">Supplier profile</h1>
      {message ? <p className="text-sm text-navy">{message}</p> : null}
      <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl bg-white p-5">
        <Field name="legalName" placeholder="Company name" aria-label="Company name" />
        <Field name="contactPerson" placeholder="Contact person" aria-label="Contact person" />
        <Field name="businessCategory" placeholder="Business category" aria-label="Business category" />
        <Field
          name="materialSourcingLocation"
          placeholder="Material sourcing location"
          aria-label="Sourcing location"
        />
        <Field name="district" placeholder="District" aria-label="District" />
        <Button type="submit">Save profile</Button>
      </form>
      <form onSubmit={upload} className="grid gap-3 rounded-2xl bg-white p-5">
        <h2 className="font-display text-2xl text-navy">Verification documents</h2>
        <input name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" required />
        <Button type="submit">Upload</Button>
      </form>
    </div>
  );
}

type Listing = {
  id: string;
  grade?: string | null;
  status: string;
  availableStockMt: string;
  reservedMt: string;
  currency: string;
  expectedPricePerMt?: string | null;
  isDemonstration: boolean;
  product?: { name: string };
};

export function SupplierMaterials() {
  const [rows, setRows] = useState<Listing[] | null>(null);
  useEffect(() => {
    api<Listing[]>("/supplier/listings")
      .then(setRows)
      .catch(() => setRows([]));
  }, []);
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl text-navy">Materials</h1>
        <Button asChild>
          <Link href="/supplier/materials/new">List material</Link>
        </Button>
      </div>
      <div className="mt-6 grid gap-3">
        {(rows || []).map((row) => (
          <Card key={row.id} className="rounded-2xl p-4 shadow-none">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl text-navy">{row.product?.name}</h2>
              <Badge value={row.status} />
              {row.isDemonstration ? <Badge value="DEMONSTRATION" /> : null}
            </div>
            <p className="mt-2 text-sm text-mute">
              {row.grade || "No grade"} · on hand {tonnes(row.availableStockMt)} · reserved {tonnes(row.reservedMt)} ·{" "}
              {row.expectedPricePerMt ? money(row.expectedPricePerMt, row.currency) : "No price"} / MT
            </p>
          </Card>
        ))}
        {rows && !rows.length ? <Empty>No material listed yet.</Empty> : null}
      </div>
    </div>
  );
}

export function SupplierMaterialForm() {
  const [products, setProducts] = useState<Array<{ id: string; name: string }>>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ data: Array<{ id: string; name: string }> }>("/products?pageSize=50").then((result) =>
      setProducts(result.data),
    );
  }, []);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const created = await api<{ id: string }>("/supplier/listings", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      await api(`/supplier/listings/${created.id}/submit`, { method: "POST" });
      const photo = form.get("photo");
      const report = form.get("report");
      if (photo instanceof File && photo.size) {
        const body = new FormData();
        body.set("file", photo);
        await api(`/supplier/listings/${created.id}/photos`, { method: "POST", body });
      }
      if (report instanceof File && report.size) {
        const body = new FormData();
        body.set("file", report);
        await api(`/supplier/listings/${created.id}/reports`, { method: "POST", body });
      }
      setMessage("Listing submitted for review. Enter only values you can support with a document.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save the listing");
    }
  }
  return (
    <form onSubmit={onSubmit} className="grid max-w-3xl gap-3">
      <h1 className="font-display text-4xl text-navy">List material</h1>
      <p className="text-sm text-mute">Leave chemical fields blank unless you have a result. Do not guess a purity.</p>
      <select name="productId" required className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
        <option value="">Product</option>
        {products.map((product) => (
          <option key={product.id} value={product.id}>
            {product.name}
          </option>
        ))}
      </select>
      <Field name="materialType" placeholder="Material type" aria-label="Material type" />
      <Field name="grade" placeholder="Grade" aria-label="Grade" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="sio2" placeholder="SiO2" aria-label="SiO2" />
        <Field name="fe2o3" placeholder="Fe2O3" aria-label="Fe2O3" />
        <Field name="al2o3" placeholder="Al2O3" aria-label="Al2O3" />
        <Field
          name="electricalConductivity"
          placeholder="Electrical conductivity"
          aria-label="Electrical conductivity"
        />
        <Field name="ecUnit" placeholder="Conductivity unit" aria-label="Conductivity unit" />
        <Field name="moisture" placeholder="Moisture" aria-label="Moisture" />
        <Field name="size" placeholder="Size" aria-label="Size" />
        <Field name="mesh" placeholder="Mesh" aria-label="Mesh" />
        <Field name="availableStockMt" required placeholder="Available stock MT" aria-label="Available stock" />
        <Field name="minimumOrderMt" placeholder="Minimum order MT" aria-label="Minimum order" />
        <Field name="expectedPricePerMt" placeholder="Expected price per MT" aria-label="Expected price" />
        <select name="currency" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
          {currencies.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <Field name="materialLocation" placeholder="Material location" aria-label="Material location" />
      <select name="packaging" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
        {packagingOptions.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <Field name="loadingAvailability" placeholder="Loading availability" aria-label="Loading availability" />
      <Field name="stockAvailableOn" type="date" aria-label="Stock availability date" />
      <label className="text-sm">
        Material photo
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block" />
      </label>
      <label className="text-sm">
        Laboratory report
        <input
          name="report"
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          className="mt-2 block"
        />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {message ? <p className="text-sm text-navy">{message}</p> : null}
      <Button type="submit">Submit for review</Button>
    </form>
  );
}

type Assignment = {
  id: string;
  status: string;
  rfq?: { reference?: string };
  offer?: { id: string; status: string; pricePerMt: string } | null;
};
type AssignmentDetail = {
  id: string;
  status: string;
  message?: string | null;
  offer?: { pricePerMt: string; currency: string; quantityMt: string; status: string } | null;
  rfq: {
    reference: string;
    grade?: string | null;
    quantityMt: string;
    sio2Requirement?: string | null;
    fe2o3Requirement?: string | null;
    ecRequirement?: string | null;
    meshSize?: string | null;
    packaging?: string | null;
    deliveryLocation?: string | null;
    destinationPort?: string | null;
    incoterm?: string | null;
    country?: string | null;
    companyName: string;
    product?: { name: string } | null;
    isDemonstration: boolean;
  };
};

export function SupplierAssignments() {
  const [rows, setRows] = useState<Assignment[] | null>(null);
  useEffect(() => {
    api<Assignment[]>("/supplier/assignments")
      .then(setRows)
      .catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Assigned RFQs</h1>
      <div className="mt-6 grid gap-3">
        {(rows || []).map((row) => (
          <Link key={row.id} href={`/supplier/rfqs/${row.id}`} className="rounded-2xl bg-white p-4">
            {row.rfq?.reference} <Badge value={row.status} />
          </Link>
        ))}
        {rows && !rows.length ? <Empty>No RFQs have been assigned.</Empty> : null}
      </div>
    </div>
  );
}

export function SupplierAssignmentDetail({ id }: { id: string }) {
  const [row, setRow] = useState<AssignmentDetail | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    api<AssignmentDetail>(`/supplier/assignments/${id}`).then(setRow);
    api<Listing[]>("/supplier/listings")
      .then(setListings)
      .catch(() => setListings([]));
  }, [id]);
  async function offer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api(`/supplier/assignments/${id}/offer`, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      setMessage("Offer submitted. It is visible only to Lakshmi Enterprises until a buyer quotation is prepared.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit the offer");
    }
  }
  if (!row) return <p className="text-sm text-mute">Loading…</p>;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section>
        <h1 className="font-display text-4xl text-navy">{row.rfq.reference}</h1>
        {row.rfq.isDemonstration ? <p className="mt-3 text-sm text-gold">Demonstration enquiry.</p> : null}
        <dl className="mt-4 grid gap-2 text-sm">
          <div>Buyer company: {row.rfq.companyName}</div>
          <div>Product: {row.rfq.product?.name}</div>
          <div>Quantity: {tonnes(row.rfq.quantityMt)}</div>
          <div>Grade: {row.rfq.grade || "—"}</div>
          <div>SiO2: {row.rfq.sio2Requirement || "—"}</div>
          <div>Fe2O3: {row.rfq.fe2o3Requirement || "—"}</div>
          <div>EC: {row.rfq.ecRequirement || "—"}</div>
          <div>Mesh / size: {row.rfq.meshSize || "—"}</div>
          <div>Delivery: {row.rfq.deliveryLocation || "—"}</div>
          <div>Destination: {row.rfq.destinationPort || "—"}</div>
          <div>Incoterm: {row.rfq.incoterm || "—"}</div>
        </dl>
        {row.message ? <p className="mt-4 text-sm text-mute">{row.message}</p> : null}
        <Button
          className="mt-4"
          variant="outline"
          onClick={() =>
            api(`/supplier/assignments/${id}/decline`, { method: "POST" }).then(() =>
              setMessage("Assignment declined."),
            )
          }
        >
          Decline
        </Button>
      </section>
      <form onSubmit={offer} className="grid gap-3 rounded-2xl bg-white p-5">
        <h2 className="font-display text-2xl text-navy">Your offer</h2>
        <select name="listingId" className="h-11 rounded-xl border border-line px-3 text-sm">
          <option value="">Link a listing</option>
          {listings.map((listing) => (
            <option key={listing.id} value={listing.id}>
              {listing.product?.name} · {listing.grade}
            </option>
          ))}
        </select>
        <Field name="pricePerMt" required placeholder="Price per MT" aria-label="Price per MT" />
        <select name="currency" className="h-11 rounded-xl border border-line px-3 text-sm">
          {currencies.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <Field name="quantityMt" required defaultValue={row.rfq.quantityMt} aria-label="Quantity" />
        <Field name="packaging" placeholder="Packaging" aria-label="Packaging" />
        <Field name="loadingPort" placeholder="Loading port" aria-label="Loading port" />
        <Field name="leadTimeDays" type="number" placeholder="Lead time in days" aria-label="Lead time" />
        <Field name="validUntil" type="date" aria-label="Valid until" />
        <Area name="notes" placeholder="Notes" aria-label="Notes" />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {message ? <p className="text-sm text-navy">{message}</p> : null}
        <Button type="submit">{row.offer ? "Revise offer" : "Submit offer"}</Button>
      </form>
    </div>
  );
}

export function SupplierOffers() {
  const [rows, setRows] = useState<
    Array<{
      id: string;
      status: string;
      pricePerMt: string;
      currency: string;
      quantityMt: string;
      rfq?: { reference: string };
    }>
  >([]);
  useEffect(() => {
    api<typeof rows>("/supplier/offers")
      .then(setRows)
      .catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Offers</h1>
      <div className="mt-6 grid gap-3">
        {rows.map((row) => (
          <Card key={row.id} className="rounded-2xl p-4 shadow-none">
            {row.rfq?.reference} · {money(row.pricePerMt, row.currency)} / MT · {tonnes(row.quantityMt)}{" "}
            <Badge value={row.status} />
          </Card>
        ))}
        {!rows.length ? <Empty>No offers submitted.</Empty> : null}
      </div>
    </div>
  );
}

export function SupplierOrders() {
  const [rows, setRows] = useState<
    Array<{ id: string; reference: string; status: string; quantityMt: string; currency: string; total: string }>
  >([]);
  useEffect(() => {
    api<typeof rows>("/supplier/purchase-orders")
      .then(setRows)
      .catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Purchase orders</h1>
      <div className="mt-6 grid gap-3">
        {rows.map((row) => (
          <Link key={row.id} href={`/supplier/orders/${row.id}`} className="rounded-2xl bg-white p-4">
            {row.reference} <Badge value={row.status} />
            <p className="mt-2 text-sm">
              {tonnes(row.quantityMt)} · {money(row.total, row.currency)}
            </p>
          </Link>
        ))}
        {!rows.length ? <Empty>No purchase orders yet.</Empty> : null}
      </div>
    </div>
  );
}

export function SupplierOrderDetail({ id }: { id: string }) {
  const [message, setMessage] = useState("");
  async function dispatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api(`/supplier/purchase-orders/${id}/dispatch`, {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    setMessage("Dispatch update recorded.");
  }
  return (
    <div className="grid max-w-xl gap-4">
      <h1 className="font-display text-4xl text-navy">Dispatch</h1>
      <Button
        variant="outline"
        onClick={() =>
          api(`/supplier/purchase-orders/${id}/acknowledge`, { method: "POST" }).then(() =>
            setMessage("Purchase order acknowledged."),
          )
        }
      >
        Acknowledge order
      </Button>
      <form onSubmit={dispatch} className="grid gap-3 rounded-2xl bg-white p-5">
        <select name="status" className="h-11 rounded-xl border border-line px-3 text-sm">
          <option>PLANNED</option>
          <option>LOADED</option>
          <option>IN_TRANSIT</option>
          <option>DELIVERED</option>
        </select>
        <select name="mode" className="h-11 rounded-xl border border-line px-3 text-sm">
          <option>ROAD</option>
          <option>SEA</option>
          <option>RAIL</option>
          <option>MULTIMODAL</option>
        </select>
        <Field name="carrier" placeholder="Carrier" aria-label="Carrier" />
        <Field name="trackingRef" placeholder="Tracking reference" aria-label="Tracking reference" />
        <Area name="notes" placeholder="Notes" aria-label="Notes" />
        <Button type="submit">Save dispatch update</Button>
      </form>
      {message ? <p className="text-sm text-navy">{message}</p> : null}
    </div>
  );
}

export function SupplierDocuments() {
  return <DocumentCentre />;
}
