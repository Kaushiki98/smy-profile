import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PageHero({ kicker, title, lede }: { kicker: string; title: string; lede: string }) {
  return (
    <section className="border-b border-line bg-white">
      <div className="mx-auto max-w-page px-5 py-16 md:py-24">
        <p className="text-xs tracking-[0.28em] text-gold-deep">{kicker}</p>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-tight text-navy md:text-6xl">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-mute">{lede}</p>
      </div>
    </section>
  );
}

export function ProductCard({ product }: { product: { slug: string; name: string; summary: string; imageUrl?: string | null; imageAlt?: string | null } }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-navy/5">
        {product.imageUrl ? (
          <Image src={product.imageUrl} alt={product.imageAlt || product.name} fill className="object-cover transition duration-700 group-hover:scale-[1.03]" sizes="(min-width: 1024px) 25vw, 100vw" />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl text-navy">{product.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-6 text-mute">{product.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline"><Link href={`/products/${product.slug}`}>View Details</Link></Button>
          <Button asChild size="sm" variant="gold"><Link href={`/request-quote?product=${product.slug}`}>Request Quote</Link></Button>
        </div>
      </div>
    </article>
  );
}

export function EnquiryBand() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-page gap-8 px-5 py-20 md:grid-cols-[1.2fr_0.8fr] md:items-end">
        <div>
          <p className="text-xs tracking-[0.28em] text-gold-deep">ENQUIRIES</p>
          <h2 className="mt-3 font-display text-4xl tracking-tight text-navy md:text-5xl">Tell us the material, the quantity and the destination.</h2>
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <Button asChild size="lg"><Link href="/request-quote">Request a Quote</Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/contact">Contact the desk</Link></Button>
        </div>
      </div>
    </section>
  );
}
