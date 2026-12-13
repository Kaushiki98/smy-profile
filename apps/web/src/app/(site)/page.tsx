import type { Metadata } from "next";
import { HomePage } from "@/components/public/home";
import { catalogueProducts } from "@/lib/public-catalogue";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Page() {
  return <HomePage products={catalogueProducts()} />;
}
