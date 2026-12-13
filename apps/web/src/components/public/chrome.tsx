"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { links } from "@/components/public/nav";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
