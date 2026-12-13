import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExpandableText } from "@/components/public/expandable-text";
import { findStaticProduct, productDetailPath, supplyForms } from "@/lib/public-catalogue";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  title,
  className,
}: {
  product: { slug: string; name: string; summary: string; imageUrl?: string | null; imageAlt?: string | null };
  title?: string;
  className?: string;
}) {
  const detail = productDetailPath(product.slug);
  return (
    <Card
      className={cn(
        "group flex h-full flex-col overflow-hidden border border-line shadow-[0_12px_28px_-10px_rgba(20,43,67,0.22)]",
        className,
      )}
    >
      <div className="relative h-48 overflow-hidden bg-canvas">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.imageAlt || product.name}
            fill
            quality={68}
            className="object-cover transition duration-700 group-hover:scale-[1.04]"
            sizes="(min-width: 1024px) 20rem, 100vw"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-display text-xl text-navy">{title || product.name}</h3>
        <ExpandableText text={product.summary} />
        <div className={detail ? "grid grid-cols-2 items-center gap-2" : ""}>
          <Button asChild size="sm" variant="gold" className={cn("h-11", detail && "w-full px-2")}>
            <Link href={`/request-quote?product=${product.slug}`}>Request Quote</Link>
          </Button>
          {detail ? (
            <Button asChild size="sm" variant="outline" className="h-11 w-full px-2">
              <Link href={detail}>View Details</Link>
            </Button>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

export function SupplyCards() {
  return (
    <div className="mt-8 grid gap-5 max-sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-4">
      {supplyForms.map((form) => {
        const item = findStaticProduct(form.slug);
        if (!item) return null;
        return <ProductCard key={form.id} product={item} title={form.label} />;
      })}
    </div>
  );
}
