import type { Metadata } from "next";

// Each page names its own canonical and social-card details. Setting openGraph replaces the layout's,
// so the shared image is repeated here.
export function pageMeta(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} · Lakshmi Enterprises`,
      description,
      url: path,
      siteName: "Lakshmi Enterprises",
      type: "website",
      images: [{ url: "/media/hero-quartz.jpg", width: 1200, height: 675, alt: "White quartz mineral" }],
    },
  };
}
