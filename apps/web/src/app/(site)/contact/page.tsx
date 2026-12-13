import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/public/page-hero";
import { ContactForm } from "@/components/public/forms";
import { serverGet } from "@/lib/api";
import type { PublicSettings } from "@/components/public/chrome";

export const metadata: Metadata = { title: "Contact", description: "Contact Lakshmi Enterprises about quartz and industrial mineral supply." };

function safeMap(url?: string) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    if (!parsed.hostname.endsWith("google.com") && !parsed.hostname.endsWith("google.co.in")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export default async function ContactPage() {
  const settings = (await serverGet<PublicSettings & { mapEmbedUrl?: string }>("/settings/public")) || {};
  const map = safeMap(settings.mapEmbedUrl);
  return (
    <>
      <PageHero kicker="CONTACT" title="Lakshmi Enterprises" lede="Send a buyer enquiry, a supplier enquiry, or a general note. Contact details appear here only after they are saved in company settings." />
      <section className="mx-auto grid max-w-page gap-8 px-5 pb-24 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="rounded-[1.5rem] bg-navy p-7 text-white">
          <h2 className="font-display text-2xl">Company</h2>
          <dl className="mt-6 grid gap-4 text-sm text-white/75">
            <div><dt className="text-gold">Address</dt><dd>{settings.address || "Not published yet."}</dd></div>
            <div><dt className="text-gold">Phone</dt><dd>{settings.phone || "Not published yet."}</dd></div>
            <div><dt className="text-gold">WhatsApp</dt><dd>{settings.whatsapp || "Not published yet."}</dd></div>
            <div><dt className="text-gold">Email</dt><dd>{settings.email || "Not published yet."}</dd></div>
          </dl>
          {map ? <iframe title="Company location" src={map} className="mt-6 h-56 w-full rounded-2xl border-0" loading="lazy" /> : <p className="mt-6 text-sm text-white/60">A map will appear when a Google Maps embed is saved in settings.</p>}
        </aside>
        <div className="grid gap-10">
          <div><h2 className="font-display text-2xl text-navy">General enquiry</h2><div className="mt-4"><Suspense><ContactForm /></Suspense></div></div>
          <div><h2 className="font-display text-2xl text-navy">Buyer enquiry</h2><div className="mt-4"><Suspense><ContactForm type="BUYER" /></Suspense></div></div>
          <div><h2 className="font-display text-2xl text-navy">Supplier enquiry</h2><div className="mt-4"><Suspense><ContactForm type="SUPPLIER" /></Suspense></div></div>
        </div>
      </section>
    </>
  );
}
