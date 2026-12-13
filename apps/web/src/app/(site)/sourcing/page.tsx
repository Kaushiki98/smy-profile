import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Sourcing and supply", description: "How Lakshmi Enterprises sources quartz, documents quality and coordinates bulk supply." };

const items = [
  ["Mineral sourcing", "The requirement is read first: product, grade, chemistry, quantity and destination."],
  ["Supplier coordination", "Approved suppliers with matching listings can be asked to offer. They do not see each other’s prices."],
  ["Material procurement", "An accepted buyer quotation can be covered by a supplier purchase order."],
  ["Quality documentation", "Laboratory files and batch results stay attached to the material they describe."],
  ["Bulk supply", "Quantities are handled in metric tonnes. Packaging can be bulk, jumbo bags or standard bags."],
  ["Packaging", "The packaging on the quotation is the packaging being offered for that order."],
  ["Logistics coordination", "Road and sea movements can be recorded with a loading point, destination, carrier and tracking reference."],
  ["Domestic and international enquiries", "India and overseas buyers can ask for EXW, FOB, CFR, CIF or DAP. Currency can be INR, USD, AED, EUR or another enabled code."],
];

export default function SourcingPage() {
  return (
    <>
      <PageHero kicker="SOURCING AND SUPPLY" title="From a requirement to a dispatched order." lede="Sourcing is coordinated inside the platform so the buyer, the supplier and the company each see only the records that belong to them." />
      <section className="mx-auto grid max-w-page gap-4 px-5 pb-10 md:grid-cols-2">
        {items.map(([title, copy]) => <article key={title} className="rounded-[1.4rem] bg-white p-6"><h2 className="font-display text-xl text-navy">{title}</h2><p className="mt-2 text-sm leading-7 text-mute">{copy}</p></article>)}
      </section>
      <div className="mx-auto flex max-w-page gap-3 px-5 pb-24">
        <Button asChild variant="gold"><Link href="/request-quote">Buyer enquiry</Link></Button>
        <Button asChild variant="outline"><Link href="/register/supplier">Supplier registration</Link></Button>
      </div>
    </>
  );
}
