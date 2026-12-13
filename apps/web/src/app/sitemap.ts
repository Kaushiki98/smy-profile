import type { MetadataRoute } from "next";
import { staticProducts } from "@/lib/public-catalogue";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticPaths = ["", "/about", "/products", "/quality", "/industries", "/sourcing", "/gallery", "/contact", "/request-quote", "/privacy", "/terms", "/cookies", "/data-protection", "/disclaimer", "/enquiry-terms"];
  return [
    ...staticPaths.map((path) => ({ url: `${site}${path || "/"}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 })),
    ...staticProducts.map((product) => ({ url: `${site}/products/${product.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
