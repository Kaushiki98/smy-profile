import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ProductCard, SupplyCards } from "@/components/public/blocks";
import { PageHero } from "@/components/public/page-hero";
import { catalogueProducts } from "@/lib/public-catalogue";

export const metadata: Metadata = pageMeta(
  "Quartz products",
  "Glossy Quartz - Low EC, Semi Glossy Quartz - Low EC, Milky Quartz, Granular Quartz Lumps, Semi Granular Quartz Lumps, M Grade and B Grade from Lakshmi Enterprises.",
  "/products",
);

export default function ProductsPage() {
  const products = catalogueProducts();
  return (
    <>
      <PageHero title="Products" compact />
      <section className="mx-auto grid max-w-page gap-5 px-5 pb-10 pt-4 max-sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
        <h2 className="sr-only">All quartz products</h2>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>
      <section className="mx-auto max-w-page px-5 pb-20 pt-10">
        <h2 className="font-display text-4xl text-navy">Supply Form</h2>
        <SupplyCards />
      </section>
    </>
  );
}
