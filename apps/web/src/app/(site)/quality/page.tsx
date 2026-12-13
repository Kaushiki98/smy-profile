import type { Metadata } from "next";
import { PageHero } from "@/components/public/page-hero";

export const metadata: Metadata = { title: "Quality assurance", description: "How Lakshmi Enterprises reviews quartz and industrial mineral batches before a quotation." };

const steps = [
  ["Quality philosophy", "A buyer’s limit is compared with a named batch. The website does not carry a standing purity claim."],
  ["Material inspection", "Photographs and physical description are recorded with the listing when the supplier provides them."],
  ["Chemical testing", "SiO2, Fe2O3, Al2O3, conductivity and moisture are stored only when a result is entered for that batch."],
  ["Laboratory reports", "Uploaded reports stay private. They are shared with the buyer when the quotation permits it."],
  ["Batch verification", "Each result is tied to a batch code. A later shipment does not inherit an earlier result."],
  ["Specification comparison", "The buyer’s requested limits and the supplier’s stated results are both visible to the team before a price is sent."],
  ["Material photographs", "Images illustrate the material. They are not a substitute for the laboratory record."],
  ["Documentation", "Quotations, invoices, packing lists and shipping files are kept in the document centre according to role."],
];

export default function QualityPage() {
  return (
    <>
      <PageHero kicker="QUALITY" title="Assurance is a record, not a badge." lede="Lakshmi Enterprises reviews material against the requirement on the enquiry. Certificates are shown only when a file has actually been uploaded for that batch." />
      <section className="mx-auto grid max-w-page gap-4 px-5 pb-24 md:grid-cols-2">
        {steps.map(([title, copy], index) => (
          <article key={title} className="rounded-[1.4rem] bg-white p-6 shadow-card">
            <p className="text-xs tracking-[0.18em] text-gold">{String(index + 1).padStart(2, "0")}</p>
            <h2 className="mt-3 font-display text-2xl text-navy">{title}</h2>
            <p className="mt-3 text-sm leading-7 text-mute">{copy}</p>
          </article>
        ))}
      </section>
    </>
  );
}
