import Link from "next/link";
import Image from "next/image";
import { CatalogueRow } from "@/components/public/catalogue-row";
import { Reveal } from "@/components/public/reveal";
import { Button } from "@/components/ui/button";

export type CatalogueProduct = {
  id: string;
  name: string;
  slug: string;
  summary: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
};

const highlights = [
  ["01", "Mineral sourcing", "Requirements are matched with material that can be documented, rather than with a standing catalogue claim."],
  ["02", "Quality focus", "Chemistry, size and conductivity are treated as batch records. Nothing is presented as a general purity."],
  ["03", "Bulk supply", "Enquiries are handled in metric tonnes, with packaging and delivery terms agreed on the quotation."],
  ["04", "Global enquiries", "Buyers in India and overseas can request EXW, FOB, CFR, CIF or DAP terms."],
];

const industries = [
  ["Glass", "Container, flat and specialty glass makers enquire for silica-bearing feedstock."],
  ["Ceramics", "Body and glaze manufacturers enquire where mesh and iron limits matter."],
  ["Foundry", "Foundries enquire for sized silica material against an agreed specification."],
  ["Engineered stone", "Slab and surface producers enquire where colour and chemistry are both specified."],
  ["Other industries", "Construction materials and other industrial users can submit a requirement for review."],
];

export function HomePage({ products }: { products: CatalogueProduct[] }) {
  return (
    <>
      <section className="mx-auto grid max-w-page items-stretch gap-6 px-5 pb-8 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-10">
        <div className="flex flex-col justify-end rounded-[2rem] bg-navy px-7 py-10 text-white sm:px-10 sm:py-14">
          <p className="text-xs tracking-[0.28em] text-gold">QUARTZ & MINERAL TRADING</p>
          <h1 className="mt-6 max-w-xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">Pure Minerals. Trusted Partnerships. Global Supply.</h1>
          <p className="mt-6 max-w-lg text-lg text-white/80">Connecting Quality Quartz & Industrial Minerals to Industries Worldwide.</p>
          <p className="mt-4 max-w-lg text-sm leading-7 text-white/65">Lakshmi Enterprises specializes in quartz and industrial mineral trading, connecting dependable sources with businesses seeking quality raw materials and reliable bulk supply.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg"><Link href="/products">Explore Our Products</Link></Button>
            <Button asChild variant="outline" size="lg" className="border-white/20 bg-transparent text-white hover:bg-white/10"><Link href="/request-quote">Request a Quote</Link></Button>
          </div>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] bg-navy-deep">
          <Image src="/media/hero-quartz.jpg" alt="White quartz mineral" fill priority quality={70} className="object-cover" sizes="(min-width: 1024px) 42vw, 100vw" />
          <div className="absolute inset-4 rounded-[1.4rem] border border-gold/50" />
        </div>
      </section>

      <section className="mx-auto max-w-page px-5 py-16">
        <Reveal className="grid gap-8 md:grid-cols-4">
          {highlights.map(([index, title, copy]) => (
            <article key={title} className="border-t border-navy/15 pt-5">
              <p className="font-display text-sm text-gold">{index}</p>
              <h2 className="mt-3 font-display text-xl text-navy">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-mute">{copy}</p>
            </article>
          ))}
        </Reveal>
      </section>

      <section className="mx-auto max-w-page px-5 pb-20">
        <div className="mb-8 flex items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.22em] text-gold">CATALOGUE</p>
            <h2 className="mt-3 font-display text-4xl text-navy">Product catalogue</h2>
          </div>
          <Link href="/products" className="hidden text-sm text-navy underline decoration-gold underline-offset-4 sm:inline">View the catalogue</Link>
        </div>
        {products.length ? <CatalogueRow products={products} /> : null}
        {!products.length ? <p className="rounded-2xl border border-dashed border-line p-8 text-sm text-mute">The product catalogue will appear when the trading service is available.</p> : null}
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-page gap-12 px-5 py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <p className="text-xs tracking-[0.22em] text-gold">ABOUT</p>
            <h2 className="mt-3 font-display text-4xl text-navy sm:text-5xl">Built on Quality. Driven by Trust.</h2>
            <div className="mt-6 grid gap-4 text-base leading-8 text-ink/80">
              <p>Lakshmi Enterprises is engaged in quartz and industrial mineral trading, supporting businesses through mineral sourcing, procurement and bulk supply coordination.</p>
              <p>We aim to establish dependable relationships with buyers and suppliers through transparent communication, quality-focused material selection and reliable supply coordination.</p>
            </div>
            <Button asChild className="mt-8" variant="primary"><Link href="/about">About the company</Link></Button>
          </Reveal>
          <div className="grid gap-4">
            <blockquote className="rounded-[1.6rem] bg-navy p-8 text-white">
              <p className="text-xs tracking-[0.22em] text-gold">VISION</p>
              <p className="mt-4 font-display text-2xl leading-snug">To become a trusted mineral trading partner connecting Indian mineral resources with industrial markets worldwide.</p>
            </blockquote>
            <blockquote className="rounded-[1.6rem] border border-line bg-canvas p-8">
              <p className="text-xs tracking-[0.22em] text-gold">MISSION</p>
              <p className="mt-4 text-lg leading-8">To deliver dependable mineral sourcing and supply solutions through quality-focused procurement, transparency and long-term partnerships.</p>
            </blockquote>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-5 py-20">
        <p className="text-xs tracking-[0.22em] text-gold">HOW AN ENQUIRY MOVES</p>
        <h2 className="mt-3 font-display text-4xl text-navy">Our business process</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {["Understand buyer requirements.", "Source suitable materials.", "Verify specifications.", "Prepare commercial quotations.", "Confirm orders.", "Coordinate dispatch and delivery."].map((step, index) => (
            <li key={step} className="flex gap-4 border-t border-line pt-4">
              <span className="font-display text-gold">{String(index + 1).padStart(2, "0")}</span>
              <span className="text-navy">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-page gap-10 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs tracking-[0.22em] text-gold">QUALITY</p>
            <h2 className="mt-3 font-display text-4xl">Checked against the batch, not a slogan.</h2>
            <p className="mt-5 text-sm leading-7 text-white/70">Material is reviewed against the buyer’s stated limits. Laboratory documents, when provided, stay with that batch. The website does not invent a certificate.</p>
            <Button asChild variant="gold" className="mt-8"><Link href="/quality">Quality assurance</Link></Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {["Material inspection", "Chemical testing", "Laboratory reports", "Batch verification", "Specification comparison", "Photographs and documents"].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 px-5 py-6 text-sm text-white/85">{item}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-5 py-20">
        <p className="text-xs tracking-[0.22em] text-gold">SECTORS</p>
        <h2 className="mt-3 font-display text-4xl text-navy">Industries we serve</h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-mute">These are the sectors we coordinate supply for. A material is suitable for an application only when the batch specification supports it.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-5">
          {industries.map(([title, copy]) => (
            <article key={title} className="rounded-[1.4rem] bg-white p-5 shadow-card">
              <h3 className="font-display text-lg text-navy">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-mute">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-page px-5 pb-24">
        <div className="overflow-hidden rounded-[2rem] bg-white shadow-card md:grid md:grid-cols-2">
          <div className="relative min-h-64">
            <Image src="/media/mineral-loading.jpg" alt="Representative bulk mineral handling" fill quality={70} className="object-cover" sizes="(min-width: 768px) 38rem, 100vw" />
          </div>
          <div className="p-8 sm:p-12">
            <p className="text-xs tracking-[0.22em] text-gold">GLOBAL BUSINESS ENQUIRIES</p>
            <h2 className="mt-3 font-display text-4xl text-navy">Tell us the grade, the tonnes and the destination.</h2>
            <p className="mt-4 text-sm leading-7 text-mute">Domestic and international buyers can send a requirement. You will receive a reference number. A quotation follows only after the specification has been reviewed.</p>
            <Button asChild className="mt-8" variant="primary"><Link href="/request-quote">Request a Quote</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
