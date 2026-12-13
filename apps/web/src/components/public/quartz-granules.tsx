"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { defaultGranuleSizes, type GranuleSize } from "@/lib/quartz-granules";

export function QuartzGranulesView({
  description,
  sizes = defaultGranuleSizes,
}: {
  description: string;
  sizes?: GranuleSize[];
}) {
  const choices = sizes.length ? sizes : defaultGranuleSizes;
  const [slug, setSlug] = useState(choices[0]?.slug || "");
  const selected = choices.find((item) => item.slug === slug) || choices[0];

  if (!selected) {
    return (
      <p className="mx-auto max-w-page px-5 py-16 text-sm text-mute">
        Quartz granule sizes will appear when they are published.
      </p>
    );
  }

  const quote = `/request-quote?product=quartz-granules&grade=${encodeURIComponent(selected.slug)}&mesh=${encodeURIComponent(selected.sizeLabel)}`;

  return (
    <article className="mx-auto max-w-page px-5 py-12">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative min-h-80 overflow-hidden rounded-[1.8rem] bg-navy-deep">
          <Image
            src="/media/quartz-granules.jpg"
            alt="White quartz granules"
            fill
            quality={70}
            className="object-cover"
            sizes="(min-width: 1024px) 36rem, 100vw"
            priority
          />
        </div>
        <div>
          <h1 className="font-display text-4xl text-navy">Quartz Granules</h1>
          <p className="mt-4 text-lg leading-8 text-ink/80">{description}</p>
          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {choices.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setSlug(item.slug)}
                className={`rounded-xl border px-3 py-2 text-left font-display text-base ${item.slug === selected.slug ? "border-gold bg-navy text-white" : "border-line bg-white text-navy"}`}
              >
                {item.sizeLabel}
              </button>
            ))}
          </div>
          <Button asChild className="mt-6" variant="gold">
            <Link href={quote}>Request a Quote</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
