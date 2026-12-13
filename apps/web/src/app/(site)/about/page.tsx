import type { Metadata } from "next";
import { PageHero } from "@/components/public/page-hero";

export const metadata: Metadata = { title: "About Us", description: "Lakshmi Enterprises trades quartz and industrial minerals through sourcing, procurement and bulk supply coordination." };

const values = [
  ["Transparency", "Commercial terms are written on the quotation. Procurement margin stays inside the company."],
  ["Quality focus", "A specification belongs to a batch. It is not treated as a permanent product claim."],
  ["Dependable coordination", "Buyer requirements, supplier offers, orders and dispatch are kept in one record."],
  ["Long-term partnerships", "The business is built around repeat supply relationships, not one-off listings."],
];

export default function AboutPage() {
  return (
    <>
      <PageHero kicker="ABOUT US" title="A trading desk for quartz and industrial minerals." lede="Lakshmi Enterprises is engaged in quartz and industrial mineral trading, supporting businesses through mineral sourcing, procurement and bulk supply coordination." />
      <section className="mx-auto grid max-w-page gap-6 px-5 pb-20 md:grid-cols-2">
        <article className="rounded-[1.5rem] bg-white p-8 shadow-card">
          <h2 className="font-display text-2xl text-navy">Business overview</h2>
          <p className="mt-4 text-sm leading-7 text-mute">The company connects buyers that need quartz or other industrial minerals with material that can be described, compared and supplied in bulk. The public catalogue names the categories. The commercial detail lives on the enquiry, the batch and the quotation.</p>
        </article>
        <article className="rounded-[1.5rem] bg-white p-8 shadow-card">
          <h2 className="font-display text-2xl text-navy">Business model</h2>
          <p className="mt-4 text-sm leading-7 text-mute">Buyers submit a requirement. Suppliers offer material they can document. Lakshmi Enterprises compares those offers and issues a buyer quotation with its own selling price, delivery terms and validity. A confirmed quotation becomes a sales order, then a supplier purchase order.</p>
        </article>
        <article className="rounded-[1.5rem] bg-navy p-8 text-white">
          <h2 className="font-display text-2xl">Vision</h2>
          <p className="mt-4 text-sm leading-7 text-white/75">To become a trusted mineral trading partner connecting Indian mineral resources with industrial markets worldwide.</p>
        </article>
        <article className="rounded-[1.5rem] border border-line p-8">
          <h2 className="font-display text-2xl text-navy">Mission</h2>
          <p className="mt-4 text-sm leading-7 text-mute">To deliver dependable mineral sourcing and supply solutions through quality-focused procurement, transparency and long-term partnerships.</p>
        </article>
      </section>
      <section className="mx-auto max-w-page px-5 pb-20">
        <h2 className="font-display text-3xl text-navy">Core values</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {values.map(([title, copy]) => <article key={title} className="border-t border-gold pt-4"><h3 className="font-display text-lg text-navy">{title}</h3><p className="mt-2 text-sm leading-6 text-mute">{copy}</p></article>)}
        </div>
      </section>
      <section className="mx-auto grid max-w-page gap-8 px-5 pb-24 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl text-navy">Sourcing philosophy</h2>
          <p className="mt-4 text-sm leading-7 text-mute">Material is sourced against a stated requirement: product, grade, chemistry, quantity, packaging and destination. Supplier listings are reviewed before they can be offered. A buyer sees the quotation, not another supplier’s price.</p>
        </div>
        <div>
          <h2 className="font-display text-3xl text-navy">Why work with Lakshmi Enterprises</h2>
          <ul className="mt-4 grid gap-3 text-sm leading-7 text-mute">
            <li>One reference number from enquiry to order.</li>
            <li>Batch-specific specifications instead of a fixed purity claim.</li>
            <li>Domestic and international commercial terms on the quotation.</li>
            <li>Buyer and supplier records kept separate.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
