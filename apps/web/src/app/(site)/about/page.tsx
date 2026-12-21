import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/public/page-hero";

export const metadata: Metadata = pageMeta(
  "About Us",
  "Lakshmi Enterprises trades quartz and industrial minerals through sourcing, procurement and bulk supply coordination.",
  "/about",
);

const steps = [
  ["Tell us what you need", "Send the product, grade, quantity and destination."],
  ["We find and check the material", "We source from suppliers and confirm the specification against the batch."],
  ["You get a clear quotation", "Price, delivery terms and validity are written on one document."],
];

const reasons = [
  "One reference number from enquiry to order.",
  "Specifications confirmed per batch, not promised in general.",
  "Domestic and international delivery terms.",
  "Long-term supply relationships, not one-off deals.",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="About Us"
        lede="Lakshmi Enterprises is a trading company for quartz and industrial minerals. We help businesses in India and abroad find dependable material in bulk, with clear specifications and clear terms."
      />

      <section className="mx-auto grid max-w-page gap-10 px-5 pb-16 pt-6 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="font-display text-4xl text-navy">Who we are</h2>
        <div className="grid gap-5 text-lg leading-8 text-ink/80">
          <p>
            We&apos;re a small trading team that sits between the people who produce minerals and the businesses that
            rely on them. We don&apos;t run a mine. Our job is to find the right material, check it properly and get it
            to you, so you have one team to talk to from your first question to the day the truck arrives.
          </p>
          <p>
            Most of what we supply is quartz, in lumps, granules and powder, along with other industrial minerals. A
            real person reads every enquiry, and every quote spells out the grade, quantity, price and delivery terms in
            writing. No surprises, just straight answers and material you can count on.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-page px-5 pb-20">
        <div className="grid overflow-hidden rounded-[2rem] bg-navy text-white md:grid-cols-2 md:divide-x md:divide-white/15">
          <div className="p-8 sm:p-12">
            <p className="h-px w-12 bg-gold" aria-hidden="true" />
            <h2 className="mt-6 font-display text-4xl">Our vision</h2>
            <p className="mt-5 max-w-md text-lg leading-8 text-white/75">
              To be a trusted partner that connects Indian mineral resources with industries worldwide.
            </p>
          </div>
          <div className="border-t border-white/15 p-8 sm:p-12 md:border-t-0">
            <p className="h-px w-12 bg-gold" aria-hidden="true" />
            <h2 className="mt-6 font-display text-4xl">Our mission</h2>
            <p className="mt-5 max-w-md text-lg leading-8 text-white/75">
              To supply quality material reliably, with honest specifications and clear terms.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-5 pb-24">
        <h2 className="font-display text-4xl text-navy">How we work</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
          {steps.map(([title, copy], index) => (
            <li key={title} className="md:px-10 md:first:pl-0 md:last:pr-0">
              <span aria-hidden="true" className="font-display text-6xl leading-none text-gold-ink/35">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-5 font-display text-xl text-navy">{title}</h3>
              <p className="mt-3 max-w-xs text-sm leading-7 text-mute">{copy}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-page px-5 py-20">
        <h2 className="font-display text-4xl text-navy">Why work with us</h2>
        <ul className="mt-10 grid gap-x-12 gap-y-6 md:grid-cols-2">
          {reasons.map((reason) => (
            <li key={reason} className="border-l-2 border-gold pl-5 text-base leading-8 text-navy">
              {reason}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
