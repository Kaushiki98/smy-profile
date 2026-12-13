"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { countries, currencies, incoterms, packagingOptions } from "@/lib/places";
import { Area, Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

type ProductOption = { id: string; name: string; slug: string };

export function ContactForm({ type = "CONTACT" }: { type?: "CONTACT" | "BUYER" | "SUPPLIER" }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      await api("/enquiries", { method: "POST", body: JSON.stringify({ type, name: form.get("name"), email: form.get("email"), phone: form.get("phone"), company: form.get("company"), country: form.get("country"), message: form.get("message") }) });
      setMessage("Your message has been received.");
      event.currentTarget.reset();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The message could not be sent.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" required placeholder="Full name" aria-label="Full name" />
        <Field name="company" placeholder="Company" aria-label="Company" />
        <Field name="email" type="email" required placeholder="Email" aria-label="Email" />
        <Field name="phone" placeholder="Phone" aria-label="Phone" />
      </div>
      <select name="country" aria-label="Country" className="h-11 rounded-xl border border-line bg-white px-3 text-sm" defaultValue="IN">
        {countries.map(([code, name]) => <option key={code} value={name}>{name}</option>)}
      </select>
      <Area name="message" required placeholder="How can we help?" aria-label="Message" />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {message ? <p className="text-sm text-navy">{message}</p> : null}
      <Button disabled={pending} type="submit">{pending ? "Sending…" : type === "SUPPLIER" ? "Send supplier enquiry" : type === "BUYER" ? "Send buyer enquiry" : "Send message"}</Button>
    </form>
  );
}

export function QuoteForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [productId, setProductId] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState("");
  const selected = params.get("product");

  useEffect(() => {
    api<{ data: ProductOption[] }>("/products?pageSize=50").then((result) => {
      setProducts(result.data);
      const match = result.data.find((item) => item.slug === selected);
      if (match) setProductId(match.id);
    }).catch(() => setProducts([]));
  }, [selected]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const dial = String(form.get("dial") || "");
    const phone = `${dial} ${form.get("phone") || ""}`.trim();
    const payload = {
      productId: form.get("productId"),
      contactName: form.get("contactName"),
      companyName: form.get("companyName"),
      email: form.get("email"),
      phone,
      country: form.get("country"),
      grade: form.get("grade"),
      quantityMt: form.get("quantityMt"),
      sio2Requirement: form.get("sio2Requirement"),
      fe2o3Requirement: form.get("fe2o3Requirement"),
      ecRequirement: form.get("ecRequirement"),
      meshSize: form.get("meshSize"),
      packaging: form.get("packaging"),
      deliveryLocation: form.get("deliveryLocation"),
      destinationPort: form.get("destinationPort"),
      incoterm: form.get("incoterm"),
      currency: form.get("currency"),
      requiredDeliveryDate: form.get("requiredDeliveryDate") || undefined,
      additionalInfo: form.get("additionalInfo"),
    };
    try {
      const created = await api<{ id: string; reference: string; guestToken?: string }>("/rfqs", { method: "POST", body: JSON.stringify(payload) });
      const file = form.get("file");
      if (file instanceof File && file.size > 0 && created.guestToken) {
        const upload = new FormData();
        upload.set("file", file);
        upload.set("guestToken", created.guestToken);
        await api(`/rfqs/${created.id}/documents`, { method: "POST", body: upload });
      }
      setReference(created.reference);
      router.replace(`/request-quote?sent=${created.reference}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The enquiry could not be submitted.");
    } finally {
      setPending(false);
    }
  }

  const sent = reference || params.get("sent");
  if (sent) {
    return <div className="rounded-[1.5rem] bg-white p-8 shadow-card"><p className="text-xs tracking-[0.22em] text-gold">REFERENCE</p><h2 className="mt-3 font-display text-4xl text-navy">{sent}</h2><p className="mt-4 text-sm leading-7 text-mute">Your enquiry is with the team. Keep this reference for follow-up. A quotation is prepared only after the requirement is reviewed.</p></div>;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-[1.5rem] bg-white p-6 shadow-card sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="contactName" required placeholder="Full name" aria-label="Full name" />
        <Field name="companyName" required placeholder="Company" aria-label="Company" />
        <Field name="email" type="email" required placeholder="Email" aria-label="Email" />
        <div className="grid grid-cols-[7rem_1fr] gap-2">
          <select name="dial" aria-label="Country code" className="h-11 rounded-xl border border-line bg-white px-2 text-sm" defaultValue="+91">
            {countries.map(([code, name, dial]) => <option key={code} value={dial}>{dial}</option>)}
          </select>
          <Field name="phone" required placeholder="Phone" aria-label="Phone" />
        </div>
        <select name="country" aria-label="Country" className="h-11 rounded-xl border border-line bg-white px-3 text-sm" defaultValue="India">
          {countries.map(([code, name]) => <option key={code} value={name}>{name}</option>)}
        </select>
        <select name="productId" required aria-label="Product" className="h-11 rounded-xl border border-line bg-white px-3 text-sm" value={productId} onChange={(event) => setProductId(event.target.value)}>
          <option value="" disabled>Product</option>
          {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
        </select>
        <Field name="grade" placeholder="Grade" aria-label="Grade" />
        <Field name="quantityMt" required type="number" min="0.001" step="0.001" placeholder="Quantity in MT" aria-label="Quantity in metric tonnes" />
        <Field name="sio2Requirement" placeholder="SiO2 requirement" aria-label="SiO2 requirement" />
        <Field name="fe2o3Requirement" placeholder="Fe2O3 requirement" aria-label="Fe2O3 requirement" />
        <Field name="ecRequirement" placeholder="EC requirement" aria-label="Electrical conductivity requirement" />
        <Field name="meshSize" placeholder="Mesh or size" aria-label="Mesh or size" />
        <select name="packaging" aria-label="Packaging" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
          {packagingOptions.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select name="currency" aria-label="Currency" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
          {currencies.map((item) => <option key={item}>{item}</option>)}
        </select>
        <Field name="deliveryLocation" placeholder="Delivery location" aria-label="Delivery location" />
        <Field name="destinationPort" placeholder="Destination port" aria-label="Destination port" />
        <select name="incoterm" aria-label="Incoterm" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
          <option value="">Incoterm</option>
          {incoterms.map((item) => <option key={item}>{item}</option>)}
        </select>
        <Field name="requiredDeliveryDate" type="date" aria-label="Required delivery date" />
      </div>
      <Area name="additionalInfo" placeholder="Additional information" aria-label="Additional information" />
      <label className="text-sm text-navy">Technical specification upload
        <input name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="mt-2 block w-full text-sm" />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <Button disabled={pending} type="submit">{pending ? "Submitting…" : "Submit enquiry"}</Button>
    </form>
  );
}
