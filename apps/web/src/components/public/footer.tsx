import { CookieSettingsButton } from "@/components/public/cookie-settings";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { WhatsAppIcon } from "@/components/brand/whatsapp-icon";
import { links } from "@/components/public/nav";
import type { PublicSettings } from "@/components/public/chrome";

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-page gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
            Pure Minerals. Trusted Partnerships. Global Supply.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/55">
            Quartz and industrial mineral trading for buyers in India and abroad. Specifications are confirmed per
            batch.
          </p>
        </div>
        <div>
          <p className="text-xs tracking-[0.22em] text-gold">EXPLORE</p>
          <div className="mt-4 grid gap-1 text-sm text-white/75">
            {links.slice(1).map(([href, label]) => (
              <Link key={href} href={href} className="py-2 hover:text-white">
                {label}
              </Link>
            ))}
            <Link href="/request-quote" className="py-2 hover:text-white">
              Request a Quote
            </Link>
          </div>
        </div>
        <div>
          <p className="text-xs tracking-[0.22em] text-gold">CONTACT</p>
          <div className="mt-4 grid gap-1 text-sm text-white/75">
            {settings.email ? (
              <a href={`mailto:${settings.email}`} className="w-fit py-2 hover:text-white">
                {settings.email}
              </a>
            ) : null}
            {settings.phone ? (
              <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="w-fit py-2 hover:text-white">
                {settings.phone}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-page flex-col gap-3 px-5 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Lakshmi Enterprises</p>
          <div className="flex flex-wrap gap-x-4">
            <Link href="/privacy" className="py-2">
              Privacy
            </Link>
            <Link href="/terms" className="py-2">
              Terms
            </Link>
            <Link href="/cookies" className="py-2">
              Cookies
            </Link>
            <Link href="/disclaimer" className="py-2">
              Disclaimer
            </Link>
            <Link href="/enquiry-terms" className="py-2">
              Quotation terms
            </Link>
            <Link href="/data-protection" className="py-2">
              Data protection
            </Link>
            <CookieSettingsButton className="py-2" />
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
    <a
      href={`https://wa.me/${whatsapp}`}
      aria-label="Chat with Lakshmi Enterprises on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-4 right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#1f6b45] text-white shadow-card transition hover:scale-105 hover:bg-[#17563a]"
      target="_blank"
      rel="noreferrer"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
