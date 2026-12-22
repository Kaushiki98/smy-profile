import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/webp"],
    qualities: [68, 70],
    minimumCacheTTL: 60 * 60 * 24,
    deviceSizes: [640, 828, 1080, 1200, 1600],
    imageSizes: [256, 384, 480],
  },
  // Old addresses from earlier versions of the site.
  async redirects() {
    return [
      { source: "/products/:slug((?!quartz-powder$|quartz-granules$).+)", destination: "/products", permanent: true },
      { source: "/quality", destination: "/about", permanent: true },
      { source: "/industries", destination: "/", permanent: true },
      { source: "/sourcing", destination: "/about", permanent: true },
      { source: "/gallery", destination: "/products", permanent: true },
      // Buyer and supplier portals are not open yet. Temporary (307) so browsers do not cache it;
      // delete these two lines to turn sign-in and registration back on.
      { source: "/login", destination: "/", permanent: false },
      { source: "/register/:path*", destination: "/", permanent: false },
      // Contact form is closed until outbound email can deliver to the company inbox.
      { source: "/contact", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // Portal and sign-in pages are not for search engines.
        source: "/:area(admin|buyer|supplier|login|register|forgot-password|reset-password|verify-email|contact)/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
