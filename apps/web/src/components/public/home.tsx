import Link from "next/link";
import Image from "next/image";
import { SupplyCards } from "@/components/public/blocks";
import { Card } from "@/components/ui/card";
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
  [
    "01",
    "Mineral sourcing",
    "Requirements are matched with material that can be documented, rather than with a standing catalogue claim.",
  ],
  [
    "02",
    "Quality focus",
    "Chemistry, size and conductivity are treated as batch records. Nothing is presented as a general purity.",
  ],
  [
    "03",
    "Bulk supply",
    "Enquiries are handled in metric tonnes, with packaging and delivery terms agreed on the quotation.",
  ],
  ["04", "Global enquiries", "Buyers in India and overseas can request EXW, FOB, CFR, CIF or DAP terms."],
];

const industries = [
  [
    "Glass",
    "Container, float and specialty glass plants buy sized quartz and powder where iron and size are tightly held.",
  ],
  [
    "Ceramics",
    "Tile, sanitaryware and tableware makers buy quartz powder for bodies and glazes, where iron content and mesh matter.",
  ],
  [
    "Foundry",
    "Foundries buy sized granules and sand-grade quartz for moulds and cores, specified by grain size and purity.",
  ],
  [
    "Engineered stone",
    "Slab producers buy white granules and powder in several sizes, with consistent colour from batch to batch.",
  ],
  ["Solar panels", "Solar glass makers and silicon producers buy low-iron quartz, confirmed against the batch report."],
  [
    "Electronics",
    "Silicon and fused-quartz users ask for glossy, low-EC quartz where chemistry is specified on the batch.",
  ],
  ["Paints", "Paint and coatings makers buy fine quartz powder as an extender, specified by mesh and whiteness."],
  [
    "Other industries",
    "Ferroalloy, refractory, rubber, plastics and construction buyers can send a requirement for review.",
  ],
];

export function HomePage({ products }: { products: CatalogueProduct[] }) {
  return (
    <>
      <section className="mx-auto grid max-w-page items-stretch gap-6 px-5 pb-8 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-10">
        <div className="flex flex-col justify-end rounded-[2rem] bg-navy px-7 py-10 text-white sm:px-10 sm:py-14">
          <p className="text-xs tracking-[0.28em] text-gold">QUARTZ & MINERAL TRADING</p>
          <h1 className="mt-6 max-w-xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Pure Minerals. Trusted Partnerships. Global Supply.
          </h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-white/65">
            Lakshmi Enterprises specializes in quartz and industrial mineral trading, connecting dependable sources with
            businesses seeking quality raw materials and reliable bulk supply.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href="/products">Explore Our Products</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/55 bg-transparent text-white hover:bg-white/10"
            >
              <Link href="/request-quote">Request a Quote</Link>
            </Button>
          </div>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] bg-navy-deep">
          <Image
            src="/media/hero-quartz.jpg"
            alt="White quartz mineral"
            fill
            priority
            quality={70}
            className="object-cover"
            sizes="(min-width: 1024px) 42vw, 100vw"
          />
          <div className="absolute inset-4 rounded-[1.4rem] border border-gold/50" />
        </div>
      </section>

      <section className="mx-auto max-w-page px-5 py-16">
        <Reveal className="grid gap-8 md:grid-cols-4">
          {highlights.map(([index, title, copy]) => (
            <article key={title} className="border-t border-navy/15 pt-5">
              <p className="font-display text-sm text-gold-ink">{index}</p>
              <h2 className="mt-3 font-display text-xl text-navy">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-mute">{copy}</p>
            </article>
          ))}
        </Reveal>
      </section>

      <section className="mx-auto max-w-page px-5 pb-8">
        {products.length ? (
          <CatalogueRow
            products={products}
            leading={
              <>
                <p className="text-xs tracking-[0.22em] text-gold-ink">CATALOGUE</p>
                <h2 className="mt-3 font-display text-4xl text-navy">Products</h2>
              </>
            }
            trailing={
              <Link
                href="/products"
                className="hidden text-sm text-navy underline decoration-gold-ink underline-offset-4 sm:inline"
              >
                View products
              </Link>
            }
          />
        ) : (
          <>
            <p className="text-xs tracking-[0.22em] text-gold-ink">CATALOGUE</p>
            <h2 className="mt-3 font-display text-4xl text-navy">Products</h2>
            <p className="mt-8 rounded-2xl border border-dashed border-line p-8 text-sm text-mute">
              Product details are being updated. Please use Request a Quote and tell us what you need.
            </p>
          </>
        )}
      </section>

      <section className="mx-auto max-w-page px-5 pb-20">
        <h2 className="font-display text-4xl text-navy">Supply Form</h2>
        <SupplyCards />
      </section>

      <section className="mx-auto max-w-page px-5 pb-20 pt-8">
        <p className="text-xs tracking-[0.22em] text-gold-ink">HOW AN ENQUIRY MOVES</p>
        <h2 className="mt-3 font-display text-4xl text-navy">Our business process</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            "Understand buyer requirements.",
            "Source suitable materials.",
            "Verify specifications.",
            "Prepare commercial quotations.",
            "Confirm orders.",
            "Coordinate dispatch and delivery.",
          ].map((step, index) => (
            <li key={step} className="flex gap-4 border-t border-line pt-4">
              <span className="font-display text-gold-ink">{String(index + 1).padStart(2, "0")}</span>
              <span className="text-navy">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-page gap-10 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs tracking-[0.22em] text-gold">QUALITY</p>
            <h2 className="mt-3 font-display text-4xl">Checked against the batch.</h2>
            <p className="mt-5 text-sm leading-7 text-white/70">
              Material is reviewed against the buyer’s stated limits. Laboratory documents, when provided, stay with
              that batch.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              "Material inspection",
              "Chemical testing",
              "Laboratory reports",
              "Batch verification",
              "Specification comparison",
              "Photographs and documents",
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 px-5 py-6 text-sm text-white/85">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-page px-5 py-20">
          <p className="text-xs tracking-[0.22em] text-gold-ink">SECTORS</p>
          <h2 className="mt-3 font-display text-4xl text-navy">Industries we serve</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-mute">
            These are the sectors we coordinate supply for. A material is suitable for an application only when the
            batch specification supports it.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {industries.map(([title, copy]) => (
              <Card key={title} className="border border-line p-5">
                <h3 className="font-display text-xl text-navy">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-mute">{copy}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-5 pb-24">
        <Card className="overflow-hidden rounded-[2rem] md:grid md:grid-cols-2">
          <div className="relative min-h-64">
            <Image
              src="/media/mineral-loading.jpg"
              alt="Representative bulk mineral handling"
              fill
              quality={70}
              className="object-cover"
              sizes="(min-width: 768px) 38rem, 100vw"
            />
          </div>
          <div className="p-8 sm:p-12">
            <p className="text-xs tracking-[0.22em] text-gold-ink">GLOBAL BUSINESS ENQUIRIES</p>
            <h2 className="mt-3 font-display text-4xl text-navy">Tell us the grade, the tonnes and the destination.</h2>
            <p className="mt-4 text-sm leading-7 text-mute">
              Domestic and international buyers can send a requirement. You will receive a reference number. A quotation
              follows only after the specification has been reviewed.
            </p>
            <Button asChild className="mt-8" variant="primary">
              <Link href="/request-quote">Request a Quote</Link>
            </Button>
          </div>
        </Card>
      </section>
    </>
  );
}
