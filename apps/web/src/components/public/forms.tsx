"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ApiError } from "@/lib/api";
import { countries } from "@/lib/places";
import { Card } from "@/components/ui/card";
import { isEnquiryEmail, PUBLIC_MAX_TONNES, PUBLIC_MIN_TONNES, publicQuantityError } from "@/lib/enquiry";
import { supplyForms } from "@/lib/public-catalogue";
import { defaultGranuleSizes } from "@/lib/quartz-granules";
import { defaultPowderGrades, type PowderGrade } from "@/lib/quartz-powder";
import { Area, Field, Row } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

type ProductOption = { id: string; name: string; slug: string };

const selectClass = "h-11 rounded-xl border border-[#7d8790] bg-white px-3 text-sm";

// Hidden from people, visible to bots. A filled value means the submission is skipped.
function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Leave this field empty
        <input name="le_hp_note" tabIndex={-1} autoComplete="off" data-lpignore="true" data-1p-ignore />
      </label>
    </div>
  );
}

function PrivacyNote() {
  return (
    <p className="text-xs leading-5 text-mute">
      By sending this form you agree that we may use your details to reply to it. See our{" "}
      <Link href="/privacy" className="underline">
        privacy notice
      </Link>
      .
    </p>
  );
}

// Enquiries are emailed to the company by the site itself. There is no database behind the public pages.
async function sendEnquiry(data: Record<string, unknown>) {
  let response: Response;
  try {
    response = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    throw new ApiError("The enquiry could not be sent. Please check your connection and try again.", 0);
  }
  const result = (await response.json().catch(() => ({}))) as { message?: string; reference?: string };
  if (!response.ok) throw new ApiError(result.message || "The enquiry could not be sent.", response.status);
  return result;
}

function firstProblem(form: HTMLFormElement) {
  const bad = form.querySelector<HTMLInputElement>(":invalid");
  if (!bad) return null;
  bad.focus();
  bad.setAttribute("aria-invalid", "true");
  const label = bad.getAttribute("aria-label") || "This field";
  const v = bad.validity;
  const reason = v.valueMissing
    ? "is required"
    : v.rangeUnderflow
      ? `must be at least ${bad.min}`
      : v.rangeOverflow
        ? `must be at most ${bad.max}`
        : v.stepMismatch
          ? "must be a whole number"
          : "is not valid";
  return `${label} ${reason}.`;
}

function clearInvalid(event: FormEvent<HTMLFormElement>) {
  (event.target as HTMLElement).removeAttribute?.("aria-invalid");
}

function FormError({ children }: { children: string }) {
  return (
    <p role="alert" className="text-sm text-red-700">
      {children}
    </p>
  );
}

const contactKinds = [
  {
    type: "CONTACT",
    label: "General",
    title: "General enquiry",
    note: "A question about the company, a product or a visit.",
  },
  {
    type: "BUYER",
    label: "Buyer",
    title: "Buyer enquiry",
    note: "You want to buy quartz or another industrial mineral in bulk.",
  },
  {
    type: "SUPPLIER",
    label: "Supplier",
    title: "Supplier enquiry",
    note: "You produce or hold material and want to supply it to us.",
  },
] as const;

export function ContactTabs() {
  const [active, setActive] = useState<(typeof contactKinds)[number]["type"]>("CONTACT");
  const current = contactKinds.find((item) => item.type === active) || contactKinds[0];

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = contactKinds[(index + step + contactKinds.length) % contactKinds.length];
    setActive(next.type);
    document.getElementById(`contact-tab-${next.type}`)?.focus();
  }

  return (
    <Card className="rounded-[1.8rem] p-6 sm:p-10">
      <div role="tablist" aria-label="Type of enquiry" className="grid grid-cols-3 gap-1 rounded-2xl bg-canvas p-1">
        {contactKinds.map((item, index) => {
          const on = item.type === active;
          return (
            <button
              key={item.type}
              id={`contact-tab-${item.type}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="contact-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(item.type)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`h-11 rounded-xl text-sm font-medium transition ${on ? "bg-navy text-white shadow-card" : "text-navy hover:bg-white"}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div id="contact-panel" role="tabpanel" aria-labelledby={`contact-tab-${active}`} className="mt-8">
        <h2 className="font-display text-4xl text-navy">{current.title}</h2>
        <p className="mt-3 text-sm leading-7 text-mute">{current.note}</p>
        <div className="mt-6">
          <ContactForm key={active} type={active} />
        </div>
      </div>
    </Card>
  );
}

export function ContactForm({ type = "CONTACT" }: { type?: "CONTACT" | "BUYER" | "SUPPLIER" }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setMessage("");
    const problem = firstProblem(formElement);
    if (problem) {
      setError(problem);
      return;
    }
    const form = new FormData(formElement);
    if (form.get("le_hp_note")) {
      setError("Your message could not be sent. Please reload the page and try again, or email us directly.");
      return;
    }
    if (!isEnquiryEmail(String(form.get("email") || ""))) {
      setError("Enter a valid email.");
      return;
    }
    setPending(true);
    try {
      await sendEnquiry({
        kind: "contact",
        type,
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        company: form.get("company"),
        country: form.get("country"),
        message: form.get("message"),
      });
      setMessage("Your message has been received.");
      formElement.reset();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The message could not be sent.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} onInput={clearInvalid} noValidate className="grid gap-4">
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <Row label="Full name">
          <Field name="name" required autoComplete="name" placeholder="Full name" aria-label="Full name" />
        </Row>
        <Row label="Company (optional)">
          <Field name="company" autoComplete="organization" placeholder="Company" aria-label="Company" />
        </Row>
        <Row label="Email">
          <Field name="email" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" />
        </Row>
        <Row label="Phone (optional)">
          <Field name="phone" type="tel" autoComplete="tel" placeholder="Phone" aria-label="Phone" />
        </Row>
      </div>
      <Row label="Country">
        <select name="country" aria-label="Country" className={selectClass} defaultValue="India">
          {countries.map(([code, name]) => (
            <option key={code} value={name}>
              {name}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Message">
        <Area name="message" required placeholder="How can we help?" aria-label="Message" />
      </Row>
      <PrivacyNote />
      {error ? <FormError>{error}</FormError> : null}
      {message ? (
        <p role="status" className="text-sm text-navy">
          {message}
        </p>
      ) : null}
      <Button disabled={pending} type="submit">
        {pending
          ? "Sending…"
          : type === "SUPPLIER"
            ? "Send supplier enquiry"
            : type === "BUYER"
              ? "Send buyer enquiry"
              : "Send message"}
      </Button>
    </form>
  );
}

export function QuoteForm({
  products,
  grades = defaultPowderGrades,
}: {
  products: ProductOption[];
  grades?: PowderGrade[];
}) {
  const params = useSearchParams();
  const [productId, setProductId] = useState("");
  const [supplyForm, setSupplyForm] = useState("");
  const [gradeSlug, setGradeSlug] = useState(params.get("grade") || "100-mesh");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState("");
  const selected = params.get("product");
  const chosen = products.find((item) => item.id === productId);
  const powder = chosen?.slug === "quartz-powder";
  const granules = chosen?.slug === "quartz-granules";
  const powderGrade = grades.find((item) => item.slug === gradeSlug) || grades[0];
  const granuleSize = defaultGranuleSizes.find((item) => item.slug === gradeSlug) || defaultGranuleSizes[0];

  useEffect(() => {
    const match = products.find((item) => item.slug === selected);
    if (match) {
      setProductId(match.id);
      setSupplyForm(supplyForms.find((item) => item.slug === match.slug)?.id || "");
    }
    const grade = params.get("grade");
    if (grade) setGradeSlug(grade);
  }, [products, selected, params]);

  function chooseProduct(id: string) {
    setProductId(id);
    const match = products.find((item) => item.id === id);
    setSupplyForm(supplyForms.find((item) => item.slug === match?.slug)?.id || "");
  }

  function chooseSupplyForm(id: string) {
    setSupplyForm(id);
    const form = supplyForms.find((item) => item.id === id);
    const match = products.find((item) => item.slug === form?.slug);
    if (match) setProductId(match.id);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const problem = firstProblem(event.currentTarget);
    if (problem) {
      setError(problem);
      return;
    }
    setPending(true);
    const form = new FormData(event.currentTarget);
    if (form.get("le_hp_note")) {
      setError("Your enquiry could not be sent. Please reload the page and try again, or email us directly.");
      setPending(false);
      return;
    }
    const quantity = Number(form.get("quantityMt"));
    const quantityError = publicQuantityError(quantity);
    if (quantityError) {
      setError(`${quantityError}.`);
      setPending(false);
      return;
    }
    if (!isEnquiryEmail(String(form.get("email") || ""))) {
      setError("Enter a valid email.");
      setPending(false);
      return;
    }
    const dial = String(form.get("dial") || "");
    const phone = `${dial} ${form.get("phone") || ""}`.trim();
    const companyName = form.get("companyName");
    const supplyFormLabel = supplyForms.find((item) => item.id === supplyForm)?.label || "";
    try {
      const created = await sendEnquiry({
        kind: "quote",
        companyName,
        email: form.get("email"),
        phone,
        country: form.get("country"),
        supplyForm: supplyFormLabel,
        product: chosen?.name || "",
        grade: form.get("grade"),
        meshSize: form.get("meshSize"),
        micronSize: form.get("micronSize"),
        quantityMt: form.get("quantityMt"),
        deliveryLocation: form.get("deliveryLocation"),
        additionalInfo: form.get("additionalInfo"),
      });
      if (!created.reference) throw new ApiError("The enquiry could not be confirmed. Please email us directly.", 0);
      setReference(created.reference);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The enquiry could not be submitted.");
    } finally {
      setPending(false);
    }
  }

  const sent = reference;
  if (sent) {
    return (
      <Card className="rounded-[1.5rem] p-8">
        <p className="text-xs tracking-[0.22em] text-gold-ink">REFERENCE</p>
        <h2 className="mt-3 font-display text-4xl text-navy">{sent}</h2>
        <p className="mt-4 text-sm leading-7 text-mute">
          Your enquiry is with the team. Keep this reference for follow-up. A quotation is prepared only after the
          requirement is reviewed.
        </p>
        <Button asChild className="mt-6" variant="primary">
          <Link href="/">Back to the homepage</Link>
        </Button>
      </Card>
    );
  }

  return (
    <Card className="rounded-[1.5rem] p-6 sm:p-8">
      <form onSubmit={onSubmit} onInput={clearInvalid} noValidate className="grid gap-4">
        <Honeypot />
        <div className="grid gap-4 sm:grid-cols-2">
          <Row label="Company">
            <Field name="companyName" required autoComplete="organization" placeholder="Company" aria-label="Company" />
          </Row>
          <Row label="Email">
            <Field name="email" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" />
          </Row>
          <div className="grid grid-cols-[7rem_1fr] gap-2">
            <Row label="Country code">
              <select
                name="dial"
                aria-label="Country code"
                className="h-11 rounded-xl border border-[#7d8790] bg-white px-2 text-sm"
                defaultValue="+91"
              >
                {countries.map(([code, name, dial]) => (
                  <option key={code} value={dial} title={name}>
                    {code} {dial}
                  </option>
                ))}
              </select>
            </Row>
            <Row label="Phone">
              <Field
                name="phone"
                type="tel"
                required
                autoComplete="tel-national"
                placeholder="Phone"
                aria-label="Phone"
              />
            </Row>
          </div>
          <Row label="Country">
            <select
              name="country"
              aria-label="Country"
              className="h-11 rounded-xl border border-[#7d8790] bg-white px-3 text-sm"
              defaultValue="India"
            >
              {countries.map(([code, name]) => (
                <option key={code} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </Row>
          <Row label="Supply Form (optional)">
            <select
              aria-label="Supply Form"
              className="h-11 rounded-xl border border-[#7d8790] bg-white px-3 text-sm"
              value={supplyForm}
              onChange={(event) => chooseSupplyForm(event.target.value)}
            >
              <option value="">Supply Form</option>
              {supplyForms.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </Row>
          <Row label="Product">
            <select
              name="productId"
              required
              aria-label="Product"
              className="h-11 rounded-xl border border-[#7d8790] bg-white px-3 text-sm"
              value={productId}
              onChange={(event) => chooseProduct(event.target.value)}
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
          </Row>
          {powder ? (
            <>
              <Row label="Mesh grade">
                <select
                  aria-label="Mesh grade"
                  className="h-11 rounded-xl border border-[#7d8790] bg-white px-3 text-sm"
                  value={gradeSlug}
                  onChange={(event) => setGradeSlug(event.target.value)}
                >
                  {grades.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.meshLabel}
                      {typeof item.micronApprox === "object" ||
                      item.micronApprox === null ||
                      item.micronApprox === undefined
                        ? ""
                        : ` · about ${item.micronApprox} microns`}
                    </option>
                  ))}
                </select>
              </Row>
              <input type="hidden" name="grade" value={powderGrade?.name || ""} />
              <input type="hidden" name="meshSize" value={powderGrade?.meshLabel || ""} />
              <input
                type="hidden"
                name="micronSize"
                value={
                  powderGrade && typeof powderGrade.micronApprox !== "object"
                    ? String(powderGrade.micronApprox ?? "")
                    : ""
                }
              />
              <div className="grid content-start gap-1.5 text-sm">
                <span className="font-medium text-navy">Approximate size</span>
                <p className="flex h-11 items-center rounded-xl border border-line bg-canvas px-3 text-sm text-navy">
                  About{" "}
                  {powderGrade && typeof powderGrade.micronApprox !== "object"
                    ? (powderGrade.micronApprox ?? "—")
                    : "—"}{" "}
                  microns · {powderGrade?.fineness}
                </p>
              </div>
            </>
          ) : granules ? (
            <>
              <Row label="Granule size">
                <select
                  aria-label="Granule size"
                  className="h-11 rounded-xl border border-[#7d8790] bg-white px-3 text-sm"
                  value={granuleSize.slug}
                  onChange={(event) => setGradeSlug(event.target.value)}
                >
                  {defaultGranuleSizes.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.sizeLabel}
                    </option>
                  ))}
                </select>
              </Row>
              <input type="hidden" name="grade" value={granuleSize.name} />
              <input type="hidden" name="meshSize" value={granuleSize.sizeLabel} />
              <div className="grid content-start gap-1.5 text-sm">
                <span className="font-medium text-navy">Approximate size</span>
                <p className="flex h-11 items-center rounded-xl border border-line bg-canvas px-3 text-sm text-navy">
                  {granuleSize.measure}
                </p>
              </div>
            </>
          ) : (
            <Row label="Grade (optional)">
              <Field name="grade" placeholder="Grade" aria-label="Grade" />
            </Row>
          )}
          <Row label="Quantity in tonnes (minimum 10)">
            <Field
              name="quantityMt"
              required
              type="number"
              min={PUBLIC_MIN_TONNES}
              max={PUBLIC_MAX_TONNES}
              step="1"
              placeholder="10 to 1,000,000"
              aria-label="Quantity in tonnes (minimum 10)"
            />
          </Row>
          {powder || granules ? null : (
            <Row label="Mesh or size (optional)">
              <Field name="meshSize" placeholder="Mesh or size" aria-label="Mesh or size" />
            </Row>
          )}
          <Row label="Delivery location (optional)">
            <Field name="deliveryLocation" placeholder="Delivery location" aria-label="Delivery location" />
          </Row>
        </div>
        <Row label={`${powder ? "Additional specifications" : "Additional information"} (optional)`}>
          <Area
            name="additionalInfo"
            placeholder={powder ? "Additional specifications" : "Additional information"}
            aria-label={powder ? "Additional specifications" : "Additional information"}
          />
        </Row>
        <PrivacyNote />
        {error ? <FormError>{error}</FormError> : null}
        <Button disabled={pending} type="submit">
          {pending ? "Submitting…" : "Submit enquiry"}
        </Button>
      </form>
    </Card>
  );
}
