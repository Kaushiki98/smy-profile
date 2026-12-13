import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/public/page-hero";
import { QuoteForm } from "@/components/public/forms";
import { staticProducts } from "@/lib/public-catalogue";

export const metadata: Metadata = { title: "Request a quote", description: "Submit a quartz or industrial mineral requirement to Lakshmi Enterprises." };

export default function QuotePage() {
  return (
    <>
      <PageHero kicker="REQUEST A QUOTE" title="Describe the parcel you need." lede="The form creates an RFQ with a unique reference. Specifications you enter are your requirements. They are not a statement of available material." />
      <div className="mx-auto max-w-page px-5 pb-24"><Suspense><QuoteForm products={staticProducts} /></Suspense></div>
    </>
  );
}
