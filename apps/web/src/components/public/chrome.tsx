"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  ["/", "Home"],
  ["/about", "About Us"],
  ["/products", "Products"],
  ["/quality", "Quality"],
  ["/industries", "Industries"],
  ["/sourcing", "Sourcing"],
  ["/gallery", "Gallery"],
  ["/contact", "Contact"],
] as const;

export type PublicSettings = {
  companyName?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  legalReviewPending?: boolean;
};

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  useEffect(() => {
    const onScroll = () => setRaised(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={cn("sticky top-0 z-40 border-b transition", raised ? "border-line bg-canvas/95 backdrop-blur" : "border-transparent bg-canvas/80 backdrop-blur")}>
      <div className="mx-auto flex h-[4.5rem] max-w-page items-center justify-between gap-6 px-5">
        <Link href="/" aria-label="Lakshmi Enterprises home"><Logo /></Link>
        <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className={cn("text-[13px] tracking-wide text-navy/80 hover:text-navy", pathname === href && "text-navy")}>{label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {/* <Link href="/login?next=/buyer" className="px-3 text-sm text-navy/80 hover:text-navy">Buyer Login</Link> */}
          {/* <Link href="/login?next=/supplier" className="px-3 text-sm text-navy/80 hover:text-navy">Supplier Login</Link> */}
          <Button asChild variant="gold" size="sm"><Link href="/request-quote">Request a Quote</Link></Button>
        </div>
        <button className="grid h-10 w-10 place-items-center rounded-full border border-line lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
          <Menu className="h-5 w-5" />
        </button>
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-navy text-white lg:hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <Logo tone="light" />
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-white/20"><X /></button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 px-5 pt-6" aria-label="Mobile">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className="border-b border-white/10 py-3 font-display text-2xl">{label}</Link>
            ))}
          </nav>
          <div className="grid gap-3 px-5 pb-8">
            <Button asChild variant="gold" size="lg"><Link href="/request-quote">Request a Quote</Link></Button>
            {/* <div className="grid grid-cols-2 gap-3">
              <Button asChild variant="light"><Link href="/login?next=/buyer">Buyer Login</Link></Button>
              <Button asChild variant="outline" className="border-white/20 bg-transparent text-white"><Link href="/login?next=/supplier">Supplier Login</Link></Button>
            </div> */}
          </div>
        </div>
      ) : null}
    </header>
  );
}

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
