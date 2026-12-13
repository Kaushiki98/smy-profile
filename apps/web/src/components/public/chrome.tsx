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

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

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
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition",
          raised ? "border-line bg-canvas/95 backdrop-blur" : "border-transparent bg-canvas/80 backdrop-blur",
        )}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-page items-center justify-between gap-6 px-5">
          <Link href="/" aria-label="Lakshmi Enterprises home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary">
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(pathname, href) ? "page" : undefined}
                className={cn(
                  "text-[13px] tracking-wide text-navy/80 hover:text-navy",
                  isActive(pathname, href) && "font-medium text-navy",
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            {/* <Link href="/login?next=/buyer" className="px-3 text-sm text-navy/80 hover:text-navy">Buyer Login</Link> */}
            {/* <Link href="/login?next=/supplier" className="px-3 text-sm text-navy/80 hover:text-navy">Supplier Login</Link> */}
            <Button asChild variant="gold" size="sm">
              <Link href="/request-quote">Request a Quote</Link>
            </Button>
          </div>
          <button
            className="grid h-11 w-11 place-items-center rounded-full border border-navy/55 text-navy lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>
      {open ? (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 flex flex-col bg-navy text-white lg:hidden"
        >
          <div className="flex items-center justify-between px-5 py-4">
            <Logo tone="light" />
            <button
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/55"
            >
              <X />
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 px-5 pt-6" aria-label="Mobile">
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="border-b border-white/10 py-3 font-display text-2xl"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="grid gap-3 px-5 pb-8">
            <Button asChild variant="gold" size="lg">
              <Link href="/request-quote">Request a Quote</Link>
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}
