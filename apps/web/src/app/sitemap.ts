import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticPaths = [
    "",
    "/about",
    "/products",
    "/products/quartz-powder",
    "/products/quartz-granules",
    "/contact",
    "/request-quote",
    "/privacy",
    "/terms",
    "/cookies",
    "/data-protection",
    "/disclaimer",
    "/enquiry-terms",
  ];
  return staticPaths.map((path) => ({
    url: `${site}${path || "/"}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));
}
