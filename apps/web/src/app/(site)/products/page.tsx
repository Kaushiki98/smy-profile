import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { serverGet } from "@/lib/api";
import { PageHero } from "@/components/public/page-hero";
import { Button } from "@/components/ui/button";
import { ProductSearch } from "@/components/public/product-search";

export const metadata: Metadata = {
  title: "Quartz products",
  description: "Glossy quartz, milky quartz, low EC quartz, low iron quartz, lumps, processed quartz and quartz powder from Lakshmi Enterprises.",
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const query = await searchParams;
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  params.set("pageSize", "24");
  const catalogue = await serverGet<{ data: Array<{ id: string; name: string; slug: string; summary: string; imageUrl?: string | null; imageAlt?: string | null; category?: { name: string } | null }> }>(`/products?${params.toString()}`);
  const products = catalogue?.data || [];
  return (
    <>
      <PageHero kicker="PRODUCTS" title="A catalogue of trading categories." lede="Search the quartz and industrial mineral categories. Chemical values appear only when a non-demonstration batch has been published." />
      <div className="mx-auto max-w-page px-5"><ProductSearch /></div>
      <section className="mx-auto grid max-w-page gap-5 px-5 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <article key={product.id} className="overflow-hidden rounded-[1.4rem] border border-line bg-white">
            <div className="relative h-52 bg-canvas">{product.imageUrl ? <Image src={product.imageUrl} alt={product.imageAlt || product.name} fill quality={68} className="object-cover" sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw" /> : null}</div>
            <div className="p-5">
              <p className="text-xs tracking-[0.16em] text-gold">{product.category?.name || "MINERAL"}</p>
              <h2 className="mt-2 font-display text-2xl text-navy">{product.name}</h2>
              <p className="mt-2 text-sm leading-6 text-mute">{product.summary}</p>
              <div className="mt-4 flex gap-2">
                <Button asChild size="sm" variant="outline"><Link href={`/products/${product.slug}`}>View Details</Link></Button>
                <Button asChild size="sm" variant="gold"><Link href={`/request-quote?product=${product.slug}`}>Request Quote</Link></Button>
              </div>
            </div>
          </article>
        ))}
      </section>
      {!products.length ? <p className="mx-auto max-w-page px-5 pb-16 text-sm text-mute">No products match this search.</p> : null}
    </>
  );
}
