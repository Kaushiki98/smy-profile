import type { Metadata } from "next";
import Image from "next/image";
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

const team = [
  {
    name: "Swamy Nadikatla",
    role: "Founder & Business Head",
    focus: ["Business strategy", "Operations", "Management"],
    photo: "/team/swamy-nadikatla.jpg",
  },
  {
    name: "Sana Vinay",
    role: "Business Partner",
    focus: ["Mining", "Mineral Trading", "Business Development"],
    photo: "/team/sana-vinay.jpg",
  },
  {
    name: "Annyam Rajeev",
    role: "Business Partner",
    focus: ["Procurement", "Trading", "Commercial Operations"],
    photo: "/team/annyam-rajeev.jpg",
  },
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
            We are a trading desk, not a mine. We work between producers and the industries that use their material,
            handling sourcing, procurement and supply coordination so that buyers deal with one team from enquiry to
            delivery.
          </p>
          <p>
            Our work covers quartz in lump, granule and powder form, along with other industrial minerals. Every
            requirement is reviewed by a person, and every quotation states the grade, quantity, price and delivery
            terms in writing.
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

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-page px-5 py-20">
          <h2 className="font-display text-4xl text-navy">Meet Our Leadership Team</h2>
          <p className="mt-4 max-w-2xl text-base leading-8 text-mute">
            The people who source, negotiate and supply. You deal with them directly.
          </p>
          <ul className="mt-12 grid gap-8 md:grid-cols-3">
            {team.map((person) => (
              <li key={person.name} className="rounded-[1.6rem] border border-line bg-canvas p-6 text-center">
                <div className="relative mx-auto h-60 w-48 overflow-hidden rounded-2xl bg-white ring-1 ring-line">
                  <Image
                    src={person.photo}
                    alt={person.name}
                    fill
                    quality={70}
                    className="object-cover object-top"
                    sizes="12rem"
                  />
                </div>
                <h3 className="mt-6 font-display text-xl text-navy">{person.name}</h3>
                <p className="mt-2 text-xs font-medium tracking-[0.16em] text-gold-ink">{person.role.toUpperCase()}</p>
                <span aria-hidden="true" className="mx-auto mt-4 block h-px w-10 bg-gold" />
                <p className="mt-4 text-sm leading-7 text-mute">{person.focus.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </div>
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
