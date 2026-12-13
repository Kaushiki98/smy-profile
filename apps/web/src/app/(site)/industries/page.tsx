import type { Metadata } from "next";
import { PageHero } from "@/components/public/page-hero";

export const metadata: Metadata = { title: "Industries", description: "Sectors that enquire for quartz and industrial minerals through Lakshmi Enterprises." };

const sectors = [
  ["Glass manufacturing", "Glass makers enquire for silica-bearing feedstock. Suitability depends on the silica, iron and size recorded for the batch."],
  ["Ceramic manufacturing", "Ceramic bodies and glazes often specify mesh and iron. Those limits are checked against the batch, not assumed from the product name."],
  ["Foundry", "Foundries may enquire for sized silica. The size on the listing is the size being offered."],
  ["Engineered stone", "Surface manufacturers may specify appearance and chemistry together. A photograph does not confirm either."],
  ["Construction-related materials", "Construction and allied manufacturers can enquire for quartz or other industrial minerals in bulk."],
  ["Other industrial sectors", "If your process needs a mineral that is not named here, send the specification. The team will say whether it can be sourced."],
];

export default function IndustriesPage() {
  return (
    <>
      <PageHero kicker="INDUSTRIES" title="Sectors we coordinate supply for." lede="An industry is a destination for an enquiry. It is not a claim that every batch is suitable for that process." />
      <section className="mx-auto grid max-w-page gap-4 px-5 pb-24 md:grid-cols-2">
        {sectors.map(([title, copy]) => (
          <article key={title} className="rounded-[1.5rem] border border-line bg-white p-7">
            <h2 className="font-display text-2xl text-navy">{title}</h2>
            <p className="mt-3 text-sm leading-7 text-mute">{copy}</p>
          </article>
        ))}
      </section>
    </>
  );
}
