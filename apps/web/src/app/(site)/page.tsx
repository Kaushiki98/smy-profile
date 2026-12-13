import { HomePage, type CatalogueProduct } from "@/components/public/home";
import { serverGet } from "@/lib/api";

export default async function Page() {
  const catalogue = await serverGet<{ data: CatalogueProduct[] }>("/products?pageSize=8");
  return <HomePage products={catalogue?.data || []} />;
}
