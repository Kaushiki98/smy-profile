"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/public/blocks";
import type { CatalogueProduct } from "@/components/public/home";

// Takes plain strings, not JSX: elements built in a server component and handed to this
// client component trigger React's "unique key" warning in development.
export function CatalogueRow({
  products,
  eyebrow,
  title,
  moreHref,
  moreLabel,
}: {
  products: CatalogueProduct[];
  eyebrow?: string;
  title: string;
  moreHref?: string;
  moreLabel?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const target = useRef<number | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  // Rapid clicks add to the pending destination instead of restarting from a half-finished scroll.
  function scrollBy(direction: -1 | 1) {
    const row = scroller.current;
    if (!row) return;
    const card = row.querySelector("article");
    const distance = card ? card.getBoundingClientRect().width + 20 : row.clientWidth * 0.8;
    const max = row.scrollWidth - row.clientWidth;
    const next = Math.min(max, Math.max(0, (target.current ?? row.scrollLeft) + direction * distance));
    target.current = next;
    row.scrollTo({ left: next, behavior: "smooth" });
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      target.current = null;
    }, 700);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const row = scroller.current;
    if (!row || event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { x: event.clientX, left: row.scrollLeft, moved: false };
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const row = scroller.current;
    const state = drag.current;
    if (!row || !state) return;
    const delta = event.clientX - state.x;
    if (!state.moved && Math.abs(delta) < 5) return;
    if (!state.moved) {
      state.moved = true;
      row.setPointerCapture(event.pointerId);
      row.style.scrollSnapType = "none";
      row.style.scrollBehavior = "auto";
      row.style.cursor = "grabbing";
    }
    row.scrollLeft = state.left - delta;
  }

  function endDrag() {
    const row = scroller.current;
    if (row && drag.current?.moved) {
      row.style.scrollSnapType = "";
      row.style.scrollBehavior = "";
      row.style.cursor = "";
    }
    // Keep `moved` until the click that follows a drag has been swallowed.
    setTimeout(() => {
      drag.current = null;
    }, 0);
  }

  return (
    <div>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          {eyebrow ? <p className="text-xs tracking-[0.22em] text-gold-ink">{eyebrow}</p> : null}
          <h2 className="mt-3 font-display text-4xl text-navy">{title}</h2>
        </div>
        <div className="flex items-center gap-4">
          {moreHref && moreLabel ? (
            <Link
              href={moreHref}
              className="hidden text-sm text-navy underline decoration-gold-ink underline-offset-4 sm:inline"
            >
              {moreLabel}
            </Link>
          ) : null}
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-label="Scroll products left"
              onClick={() => scrollBy(-1)}
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy hover:border-navy/30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Scroll products right"
              onClick={() => scrollBy(1)}
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-navy hover:border-navy/30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
      <div
        ref={scroller}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(event) => {
          if (drag.current?.moved) event.preventDefault();
        }}
        className="select-none md:cursor-grab -mx-4 flex gap-5 overflow-x-auto scroll-smooth px-4 pb-12 pt-4 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        role="region"
        aria-label="Products, scroll sideways for more"
      >
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} className="w-[18.5rem] shrink-0 snap-start sm:w-[20rem]" />
        ))}
      </div>
    </div>
  );
}
