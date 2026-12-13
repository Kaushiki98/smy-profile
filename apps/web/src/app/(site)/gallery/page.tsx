import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/public/page-hero";
import { serverGet } from "@/lib/api";

export const metadata: Metadata = { title: "Gallery", description: "Representative quartz and mineral imagery. Company photographs replace these when they are supplied." };

export default async function GalleryPage() {
  const items = await serverGet<Array<{ id: string; title: string; caption: string; imageUrl: string; altText: string; isRepresentative: boolean }>>("/gallery");
  return (
    <>
      <PageHero kicker="GALLERY" title="Material, shown plainly." lede="These pictures are representative until genuine company photographs of lumps, stock, loading, processing, packaging and transport are uploaded." />
      <section className="mx-auto grid max-w-page gap-5 px-5 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {(items || []).map((item) => (
          <figure key={item.id} className="overflow-hidden rounded-[1.4rem] bg-white shadow-card">
            <div className="relative h-64">{item.imageUrl ? <Image src={item.imageUrl} alt={item.altText} fill className="object-cover" sizes="33vw" /> : null}</div>
            <figcaption className="p-5"><p className="font-display text-xl text-navy">{item.title}</p><p className="mt-2 text-sm leading-6 text-mute">{item.caption}</p>{item.isRepresentative ? <p className="mt-3 text-xs tracking-[0.14em] text-gold">REPRESENTATIVE IMAGERY</p> : null}</figcaption>
          </figure>
        ))}
      </section>
    </>
  );
}
