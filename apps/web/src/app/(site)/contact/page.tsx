import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { PageHero } from "@/components/public/page-hero";
import { ContactTabs } from "@/components/public/forms";
import { company } from "@/lib/company";

export const metadata: Metadata = pageMeta(
  "Contact",
  "Contact Lakshmi Enterprises about quartz and industrial mineral supply.",
  "/contact",
);

export default function ContactPage() {
  const settings = company;
  const whatsapp = settings.whatsapp?.replace(/[^\d]/g, "");
  const sameNumber = whatsapp && whatsapp === settings.phone?.replace(/[^\d]/g, "");
  return (
    <>
      <PageHero title="Contact Us" lede="Send a buyer enquiry, a supplier enquiry, or a general note." />
      <section className="mx-auto max-w-page px-5 pb-16">
        <Suspense>
          <ContactTabs />
        </Suspense>
      </section>

      <section className="mx-auto max-w-page px-5 pb-24">
        <div className="grid gap-8 rounded-[1.8rem] bg-navy p-8 text-white sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div>
            <h2 className="font-display text-4xl">Get in touch</h2>
            <p className="mt-3 max-w-sm text-sm leading-7 text-white/70">
              For quotations, please use Request a Quote. For anything else, write or call.
            </p>
          </div>
          <dl className="grid gap-6 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs tracking-[0.18em] text-gold">EMAIL</dt>
              <dd className="mt-2 break-words text-base text-white">
                <a className="hover:underline" href={`mailto:${settings.email}`}>
                  {settings.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs tracking-[0.18em] text-gold">PHONE</dt>
              <dd className="mt-2 text-base text-white">
                <a className="hover:underline" href={`tel:${settings.phone?.replace(/[^\d+]/g, "")}`}>
                  {settings.phone}
                </a>
                {whatsapp ? (
                  <a
                    className="mt-2 block text-sm text-white/70 hover:text-white hover:underline"
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {sameNumber ? "Also on WhatsApp" : `WhatsApp ${settings.whatsapp}`}
                  </a>
                ) : null}
              </dd>
            </div>
            <div>
              <dt className="text-xs tracking-[0.18em] text-gold">ADDRESS</dt>
              <dd className="mt-2 whitespace-pre-line text-base leading-7 text-white/85">{settings.address}</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
