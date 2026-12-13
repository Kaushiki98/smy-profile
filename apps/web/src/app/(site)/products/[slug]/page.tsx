import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/seo";
import { QuartzGranulesView } from "@/components/public/quartz-granules";
import { QuartzPowderView } from "@/components/public/quartz-powder";
import { findStaticProduct } from "@/lib/public-catalogue";
import { defaultPowderGrades } from "@/lib/quartz-powder";

const detailSlugs = ["quartz-powder", "quartz-granules"];

export function generateStaticParams() {
  return detailSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = findStaticProduct(slug);
  if (!product || !detailSlugs.includes(slug)) return { title: "Product" };
  return pageMeta(product.name, product.summary, `/products/${slug}`);
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = findStaticProduct(slug);
  if (!product || !detailSlugs.includes(slug)) notFound();
  if (slug === "quartz-powder") {
    return <QuartzPowderView description={product.description} grades={defaultPowderGrades} />;
  }
  return <QuartzGranulesView description={product.description} />;
}
