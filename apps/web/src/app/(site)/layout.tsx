import { SiteHeader, type PublicSettings } from "@/components/public/chrome";
import { SiteFooter, WhatsAppButton } from "@/components/public/footer";
import { serverGet } from "@/lib/api";

export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = (await serverGet<PublicSettings>("/settings/public")) || {};
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.companyName || "Lakshmi Enterprises",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    description: "Quartz and industrial mineral trading.",
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.address ? { address: settings.address } : {}),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
      <SiteHeader />
      <main id="content">{children}</main>
      <SiteFooter settings={settings} />
      <WhatsAppButton settings={settings} />
    </>
  );
}
