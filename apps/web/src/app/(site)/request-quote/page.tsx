import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { PageHero } from "@/components/public/page-hero";
import { QuoteForm } from "@/components/public/forms";
import { staticProducts } from "@/lib/public-catalogue";
import { defaultPowderGrades } from "@/lib/quartz-powder";

export const metadata: Metadata = pageMeta(
  "Request a quote",
  "Submit a quartz or industrial mineral requirement to Lakshmi Enterprises.",
  "/request-quote",
);

export default function QuotePage() {
  return (
    <>
      <PageHero title="Request a Quote" />
      <div className="mx-auto max-w-page px-5 pb-24">
        <Suspense
          fallback={
            <div className="min-h-[34rem] animate-pulse rounded-[1.5rem] bg-white shadow-card" aria-busy="true" />
          }
        >
          <QuoteForm products={staticProducts} grades={defaultPowderGrades} />
        </Suspense>
      </div>
    </>
  );
}
