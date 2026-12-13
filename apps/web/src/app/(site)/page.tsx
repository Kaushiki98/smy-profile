import { HomePage } from "@/components/public/home";
import { staticProducts } from "@/lib/public-catalogue";

export default function Page() {
  return <HomePage products={staticProducts} />;
}
