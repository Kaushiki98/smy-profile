import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { serverGet } from "@/lib/api";
import { tonnes } from "@/lib/utils";

type Result = { parameter: string; value: string; unit?: string | null; method?: string | null; laboratoryName?: string | null };
type Batch = { id: string; batchCode: string; notes?: string | null; results: Result[] };
type ProductDetail = {
  name: string;
  slug: string;
  summary: string;
  description: string;
  applications?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  specifications: Array<{ id: string; parameter: string; unit?: string | null; notes?: string | null }>;
  batches: Batch[];
  availability: { quantityMt: string | null; locations: string[] };
  related: Array<{ id: string; name: string; slug: string; summary: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await serverGet<ProductDetail>(`/products/${slug}`);
  if (!product) return { title: "Product" };
  return { title: product.name, description: product.summary, alternates: { canonical: `/products/${slug}` } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await serverGet<ProductDetail>(`/products/${slug}`);
  if (!product) notFound();
  const published = product.batches.filter((batch) => batch.results.length);
  const jsonLd = published.length
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.summary,
        additionalProperty: published[0].results.map((result) => ({ "@type": "PropertyValue", name: result.parameter, value: result.value, unitText: result.unit || undefined })),
      }
    : null;
  return (
    <article className="mx-auto max-w-page px-5 py-12">
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /> : null}
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative min-h-80 overflow-hidden rounded-[1.8rem] bg-navy-deep">
          {product.imageUrl ? <Image src={product.imageUrl} alt={product.imageAlt || product.name} fill quality={70} className="object-cover" sizes="(min-width: 1024px) 36rem, 100vw" priority /> : null}
        </div>
        <div>
          <p className="text-xs tracking-[0.22em] text-gold">PRODUCT</p>
          <h1 className="mt-3 font-display text-5xl text-navy">{product.name}</h1>
          <p className="mt-4 text-lg leading-8 text-ink/80">{product.description}</p>
          <p className="mt-4 text-sm leading-7 text-mute">{product.applications}</p>
          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-2xl bg-white p-4"><dt className="text-mute">Available quantity</dt><dd className="mt-1 text-navy">{product.availability.quantityMt ? tonnes(product.availability.quantityMt) : "Provided with each quotation from current supplier availability."}</dd></div>
            <div className="rounded-2xl bg-white p-4"><dt className="text-mute">Material location</dt><dd className="mt-1 text-navy">{product.availability.locations.length ? product.availability.locations.join(", ") : "Confirmed when a batch is offered."}</dd></div>
            <div className="rounded-2xl bg-white p-4 sm:col-span-2"><dt className="text-mute">Laboratory documentation</dt><dd className="mt-1 text-navy">Shared with the quotation when a report has been uploaded for the batch. No certificate is implied by this page.</dd></div>
          </dl>
          <Button asChild className="mt-6" variant="gold"><Link href={`/request-quote?product=${product.slug}`}>Request a Quote</Link></Button>
        </div>
      </div>
      <section className="mt-14">
        <h2 className="font-display text-3xl text-navy">Specification parameters</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-mute">These are the parameters a batch can carry. Values are not shown unless a published batch includes them.</p>
        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-canvas text-mute"><tr><th className="px-4 py-3 font-medium">Parameter</th><th className="px-4 py-3 font-medium">Unit</th><th className="px-4 py-3 font-medium">Note</th></tr></thead>
            <tbody>
              {product.specifications.map((spec) => <tr key={spec.id} className="border-t border-line"><td className="px-4 py-3">{spec.parameter}</td><td className="px-4 py-3">{spec.unit || "—"}</td><td className="px-4 py-3 text-mute">{spec.notes}</td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-12">
        <h2 className="font-display text-3xl text-navy">Published batch results</h2>
        {published.length ? published.map((batch) => (
          <div key={batch.id} className="mt-4 rounded-2xl bg-white p-5">
            <h3 className="font-display text-xl text-navy">{batch.batchCode}</h3>
            {batch.notes ? <p className="mt-2 text-sm text-mute">{batch.notes}</p> : null}
            <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              {batch.results.map((result) => <li key={result.parameter} className="rounded-xl bg-canvas px-3 py-2">{result.parameter}: {result.value} {result.unit || ""}{result.laboratoryName ? ` · ${result.laboratoryName}` : ""}</li>)}
            </ul>
          </div>
        )) : <p className="mt-4 text-sm text-mute">No batch specification is published for this product yet. Ask for the current batch with your quotation.</p>}
      </section>
      {product.related.length ? (
        <section className="mt-12">
          <h2 className="font-display text-3xl text-navy">Related products</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {product.related.map((item) => <Link key={item.id} href={`/products/${item.slug}`} className="rounded-2xl border border-line bg-white p-5 hover:border-gold"><span className="font-display text-xl text-navy">{item.name}</span><span className="mt-2 block text-sm text-mute">{item.summary}</span></Link>)}
          </div>
        </section>
      ) : null}
    </article>
  );
}
