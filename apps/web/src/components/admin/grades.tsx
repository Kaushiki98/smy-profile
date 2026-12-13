"use client";

import { FormEvent, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

type Grade = {
  id: string;
  name: string;
  slug: string;
  meshLabel: string;
  micronApprox?: string | null;
  fineness: string;
  sieveStandard?: string | null;
  packaging?: string | null;
  minimumOrderMt?: string | null;
  availableStockMt?: string | null;
  availability: string;
  imageUrl?: string | null;
  isActive: boolean;
  sortOrder: number;
  product?: { name?: string; slug?: string };
};

const empty = {
  name: "",
  meshLabel: "",
  micronApprox: "",
  fineness: "",
  sieveStandard: "",
  packaging: "25 kg bags, 50 kg bags, Jumbo bags, Bulk",
  minimumOrderMt: "",
  availableStockMt: "",
  availability: "ON_REQUEST",
  imageUrl: "/media/quartz-powder.jpg",
  sortOrder: "0",
  isActive: true,
};

export function GradeDesk() {
  const [rows, setRows] = useState<Grade[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const list = await api<Grade[]>("/admin/grades");
    setRows(list);
  }

  useEffect(() => {
    load().catch(() => setRows([]));
  }, []);

  function edit(row: Grade) {
    setEditing(row.id);
    setForm({
      name: row.name,
      meshLabel: row.meshLabel,
      micronApprox: row.micronApprox ?? "",
      fineness: row.fineness,
      sieveStandard: row.sieveStandard || "",
      packaging: row.packaging || "",
      minimumOrderMt: row.minimumOrderMt ?? "",
      availableStockMt: row.availableStockMt ?? "",
      availability: row.availability,
      imageUrl: row.imageUrl || "",
      sortOrder: String(row.sortOrder),
      isActive: row.isActive,
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const body = { ...form, productSlug: "quartz-powder", isActive: form.isActive };
    try {
      if (editing) await api(`/admin/grades/${editing}`, { method: "PATCH", body: JSON.stringify(body) });
      else await api("/admin/grades", { method: "POST", body: JSON.stringify(body) });
      setMessage(editing ? "Grade updated." : "Grade added.");
      setEditing(null);
      setForm(empty);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The grade could not be saved.");
    }
  }

  async function remove(id: string) {
    await api(`/admin/grades/${id}`, { method: "DELETE" });
    if (editing === id) {
      setEditing(null);
      setForm(empty);
    }
    await load();
  }

  async function toggle(row: Grade) {
    await api(`/admin/grades/${row.id}`, {
      method: "PATCH",
      body: JSON.stringify({ ...row, productSlug: row.product?.slug || "quartz-powder", isActive: !row.isActive }),
    });
    await load();
  }

  return (
    <div className="grid gap-5">
      <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl bg-white p-5 md:grid-cols-3">
        <Field
          required
          placeholder="Grade name"
          aria-label="Grade name"
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
        <Field
          required
          placeholder="Mesh label"
          aria-label="Mesh label"
          value={form.meshLabel}
          onChange={(event) => setForm({ ...form, meshLabel: event.target.value })}
        />
        <Field
          placeholder="Approximate microns"
          aria-label="Approximate microns"
          value={form.micronApprox}
          onChange={(event) => setForm({ ...form, micronApprox: event.target.value })}
        />
        <Field
          required
          placeholder="Fineness"
          aria-label="Fineness"
          value={form.fineness}
          onChange={(event) => setForm({ ...form, fineness: event.target.value })}
        />
        <Field
          placeholder="Sieve standard"
          aria-label="Sieve standard"
          value={form.sieveStandard}
          onChange={(event) => setForm({ ...form, sieveStandard: event.target.value })}
        />
        <Field
          placeholder="Packaging, comma separated"
          aria-label="Packaging"
          value={form.packaging}
          onChange={(event) => setForm({ ...form, packaging: event.target.value })}
        />
        <Field
          placeholder="Minimum order MT"
          aria-label="Minimum order"
          value={form.minimumOrderMt}
          onChange={(event) => setForm({ ...form, minimumOrderMt: event.target.value })}
        />
        <Field
          placeholder="Available stock MT"
          aria-label="Available stock"
          value={form.availableStockMt}
          onChange={(event) => setForm({ ...form, availableStockMt: event.target.value })}
        />
        <Field
          placeholder="Photograph path"
          aria-label="Photograph"
          value={form.imageUrl}
          onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
        />
        <select
          aria-label="Availability"
          className="h-11 rounded-xl border border-line px-3 text-sm"
          value={form.availability}
          onChange={(event) => setForm({ ...form, availability: event.target.value })}
        >
          <option value="ON_REQUEST">On request</option>
          <option value="AVAILABLE">Available</option>
          <option value="UNAVAILABLE">Unavailable</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-navy">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
          />{" "}
          Active
        </label>
        <Button type="submit">{editing ? "Save grade" : "Add grade"}</Button>
        {message ? <p className="text-sm text-navy md:col-span-3">{message}</p> : null}
        {error ? <p className="text-sm text-red-700 md:col-span-3">{error}</p> : null}
      </form>
      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full text-left text-sm">
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="px-4 py-3">
                  <p className="text-navy">
                    {row.meshLabel} · {row.micronApprox || "microns not set"} · {row.fineness}
                  </p>
                  <p className="text-mute">
                    {row.isActive ? "Active" : "Inactive"} · {row.availability} · sieve {row.sieveStandard || "not set"}{" "}
                    · MOQ {row.minimumOrderMt || "not set"} · stock {row.availableStockMt || "not set"}
                  </p>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => edit(row)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => toggle(row)}>
                      {row.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(row.id)}>
                      Remove
                    </Button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const batchFields = ["SiO2", "Fe2O3", "Al2O3", "TiO2", "Moisture", "LOI", "Whiteness", "Mesh", "Micron", "D50", "D97"];

export function BatchForm({ onSaved }: { onSaved: (value: string) => void }) {
  const [products, setProducts] = useState<Array<{ id: string; name: string }>>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ data: Array<{ id: string; name: string }> }>("/admin/products?pageSize=100")
      .then((result) => setProducts(result.data || []))
      .catch(() => setProducts([]));
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const results = batchFields.flatMap((parameter) => {
      const value = String(form.get(parameter) || "").trim();
      if (!value) return [];
      return [
        {
          parameter,
          value,
          unit: String(form.get(`${parameter}-unit`) || ""),
          method: String(form.get("method") || ""),
        },
      ];
    });
    try {
      await api("/admin/batches", {
        method: "POST",
        body: JSON.stringify({
          productId: form.get("productId"),
          batchCode: form.get("batchCode"),
          notes: form.get("notes"),
          publishOnWebsite: form.get("publishOnWebsite") === "on",
          results,
        }),
      });
      onSaved("Batch saved. Only the values you entered were stored.");
      event.currentTarget.reset();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The batch could not be saved.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl bg-white p-5">
      <div className="grid gap-3 md:grid-cols-3">
        <select
          name="productId"
          required
          aria-label="Product"
          className="h-11 rounded-xl border border-line px-3 text-sm"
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
        <Field name="batchCode" required placeholder="Batch number" aria-label="Batch number" />
        <Field name="method" placeholder="Test method" aria-label="Test method" />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {batchFields.map((parameter) => (
          <div key={parameter} className="grid grid-cols-[1fr_5rem] gap-2">
            <Field name={parameter} placeholder={parameter} aria-label={parameter} />
            <Field name={`${parameter}-unit`} placeholder="Unit" aria-label={`${parameter} unit`} />
          </div>
        ))}
      </div>
      <Field name="notes" placeholder="Notes" aria-label="Notes" />
      <label className="flex items-center gap-2 text-sm text-navy">
        <input name="publishOnWebsite" type="checkbox" /> Publish these values on the website
      </label>
      <Button type="submit">Save batch</Button>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </form>
  );
}

export function DocumentForm({ onSaved }: { onSaved: (value: string) => void }) {
  const [error, setError] = useState("");
  const [products, setProducts] = useState<Array<{ id: string; name: string }>>([]);
  const [batches, setBatches] = useState<Array<{ id: string; batchCode: string; product?: { name?: string } }>>([]);
  useEffect(() => {
    api<{ data: Array<{ id: string; name: string }> }>("/admin/products?pageSize=100")
      .then((result) => setProducts(result.data || []))
      .catch(() => setProducts([]));
    api<Array<{ id: string; batchCode: string; product?: { name?: string } }>>("/admin/batches")
      .then(setBatches)
      .catch(() => setBatches([]));
  }, []);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const upload = new FormData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      setError("Choose a PDF or image.");
      return;
    }
    upload.set("file", file);
    const relatedId = String(form.get("relatedId") || "");
    upload.set("category", String(form.get("category") || "OTHER"));
    upload.set("visibility", form.get("publish") === "on" ? "SHARED" : "ADMIN");
    upload.set("relatedType", batches.some((batch) => batch.id === relatedId) ? "BATCH" : "PRODUCT");
    upload.set("relatedId", relatedId);
    try {
      await api("/admin/documents", { method: "POST", body: upload });
      onSaved("Document uploaded.");
      event.currentTarget.reset();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The document could not be uploaded.");
    }
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl bg-white p-5 md:grid-cols-2">
      <select name="category" aria-label="Document type" className="h-11 rounded-xl border border-line px-3 text-sm">
        <option value="CERTIFICATE_OF_ANALYSIS">COA</option>
        <option value="SDS">SDS</option>
        <option value="LABORATORY_REPORT">Laboratory report</option>
        <option value="TECHNICAL_REPORT">Technical report</option>
        <option value="OTHER">Other</option>
      </select>
      <select
        name="relatedId"
        required
        aria-label="Product or batch"
        className="h-11 rounded-xl border border-line px-3 text-sm"
        defaultValue=""
      >
        <option value="" disabled>
          Link to
        </option>
        {products.map((product) => (
          <option key={product.id} value={product.id}>
            Product · {product.name}
          </option>
        ))}
        {batches.map((batch) => (
          <option key={batch.id} value={batch.id}>
            Batch · {batch.product?.name || "Material"} · {batch.batchCode}
          </option>
        ))}
      </select>
      <input
        name="file"
        type="file"
        accept="application/pdf,image/jpeg,image/png,image/webp"
        aria-label="File"
        className="text-sm"
      />
      <label className="flex items-center gap-2 text-sm text-navy">
        <input name="publish" type="checkbox" /> Show on the public product page
      </label>
      <Button type="submit">Upload document</Button>
      {error ? <p className="text-sm text-red-700 md:col-span-2">{error}</p> : null}
    </form>
  );
}
