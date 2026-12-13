"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CatalogueProduct } from "@/components/public/home";

export function CatalogueRow({ products }: { products: CatalogueProduct[] }) {
  const scroller = useRef<HTMLDivElement>(null);

  function scrollBy(direction: -1 | 1) {
    const row = scroller.current;
    if (!row) return;
    const card = row.querySelector("article");
    const distance = card ? card.getBoundingClientRect().width + 20 : row.clientWidth * 0.8;
    row.scrollBy({ left: direction * distance, behavior: "smooth" });
  }

  return (
    <div>
      <div className="mb-3 flex justify-end gap-1.5">
        <button type="button" aria-label="Scroll catalogue left" onClick={() => scrollBy(-1)} className="grid h-7 w-7 place-items-center rounded-full border border-line bg-white text-navy hover:border-navy/30">
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <button type="button" aria-label="Scroll catalogue right" onClick={() => scrollBy(1)} className="grid h-7 w-7 place-items-center rounded-full border border-line bg-white text-navy hover:border-navy/30">
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
      <div
        ref={scroller}
        className="flex gap-5 overflow-x-auto scroll-smooth pb-2 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        aria-label="Product catalogue"
      >
        {products.map((product) => (
          <article key={product.id} className="group w-[18.5rem] shrink-0 snap-start overflow-hidden rounded-[1.4rem] border border-line bg-white shadow-card sm:w-[20rem]">
            <div className="relative h-48 overflow-hidden bg-canvas">
              {product.imageUrl ? <Image src={product.imageUrl} alt={product.imageAlt || product.name} fill quality={68} className="object-cover transition duration-700 group-hover:scale-[1.04]" sizes="320px" /> : null}
            </div>
            <div className="grid gap-3 p-5">
              <h3 className="font-display text-xl text-navy">{product.name}</h3>
              <p className="line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-mute">{product.summary}</p>
              <div className="flex gap-2 pt-1">
                <Button asChild size="sm" variant="outline"><Link href={`/products/${product.slug}`}>View Details</Link></Button>
                <Button asChild size="sm" variant="gold"><Link href={`/request-quote?product=${product.slug}`}>Request Quote</Link></Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
