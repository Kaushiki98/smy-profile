import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { links } from "@/components/public/nav";
import type { PublicSettings } from "@/components/public/chrome";

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  const whatsapp = settings.whatsapp?.replace(/[^\d]/g, "");
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-page gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">Pure Minerals. Trusted Partnerships. Global Supply.</p>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/55">Quartz and industrial mineral trading for buyers in India and abroad. Specifications are confirmed per batch.</p>
        </div>
        <div>
          <p className="text-xs tracking-[0.22em] text-gold">VISIT</p>
          <div className="mt-4 grid gap-2 text-sm text-white/75">
            {links.slice(1).map(([href, label]) => <Link key={href} href={href} className="hover:text-white">{label}</Link>)}
          </div>
        </div>
        <div>
          <p className="text-xs tracking-[0.22em] text-gold">ENQUIRIES</p>
          <div className="mt-4 grid gap-2 text-sm text-white/75">
            {settings.address ? <p className="whitespace-pre-line">{settings.address}</p> : <p>Company address will appear here once it is added in settings.</p>}
            {settings.phone ? <a href={`tel:${settings.phone}`}>{settings.phone}</a> : null}
            {settings.email ? <a href={`mailto:${settings.email}`}>{settings.email}</a> : null}
            {whatsapp ? <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a> : null}
            <Link href="/request-quote" className="text-gold">Request a quote</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-page flex-col gap-3 px-5 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Lakshmi Enterprises</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/cookies">Cookies</Link>
            <Link href="/disclaimer">Disclaimer</Link>
            <Link href="/enquiry-terms">Quotation terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppButton({ settings }: { settings: PublicSettings }) {
  const whatsapp = settings.whatsapp?.replace(/[^\d]/g, "");
  if (!whatsapp) return null;
  return (
    <a href={`https://wa.me/${whatsapp}`} className="fixed bottom-5 right-5 z-30 rounded-full bg-[#1f6b45] px-4 py-3 text-sm text-white shadow-card" target="_blank" rel="noreferrer">
      WhatsApp
    </a>
  );
}
