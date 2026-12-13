import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { serverGet } from "@/lib/api";

const slugs = ["privacy", "terms", "cookies", "data-protection", "disclaimer", "enquiry-terms"];

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await serverGet<{ title: string; summary?: string }>(`/pages/${slug}`);
  return { title: page?.title || "Legal", description: page?.summary };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  const page = await serverGet<{ title: string; body: string; legalReviewPending?: boolean }>(`/pages/${slug}`);
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      {page.legalReviewPending ? <p className="rounded-2xl border border-gold/40 bg-white px-4 py-3 text-sm text-navy">This page is a working draft and should be reviewed by qualified counsel before it is relied upon.</p> : null}
      <h1 className="mt-6 font-display text-5xl text-navy">{page.title}</h1>
      <div className="mt-8 whitespace-pre-wrap text-sm leading-7 text-ink/80">{page.body}</div>
    </article>
  );
}
