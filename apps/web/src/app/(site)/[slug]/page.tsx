import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { company } from "@/lib/company";
import { legalDocuments, type LegalBlock } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return Object.keys(legalDocuments).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = legalDocuments[slug];
  if (!page) return { title: "Page not found", robots: { index: false, follow: false } };
  return pageMeta(page.title, page.summary, `/${slug}`);
}

function anchor(heading: string) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p>{block}</p>;
  return (
    <ul className="grid list-disc gap-2 pl-5 marker:text-gold-ink">
      {block.list.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const related = [
  ["privacy", "Privacy"],
  ["terms", "Terms"],
  ["cookies", "Cookies"],
  ["data-protection", "Data protection"],
  ["disclaimer", "Disclaimer"],
  ["enquiry-terms", "Quotation terms"],
] as const;

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = legalDocuments[slug];
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-page px-5 pb-24 pt-12">
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl text-navy">{page.title}</h1>
        <p className="mt-4 text-base leading-8 text-mute">{page.summary}</p>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[15rem_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="On this page">
            <p className="text-xs tracking-[0.18em] text-gold-ink">ON THIS PAGE</p>
            <ol className="mt-4 grid gap-1 text-sm">
              {page.sections.map((section) => (
                <li key={section.heading}>
                  <a href={`#${anchor(section.heading)}`} className="block py-1 text-mute hover:text-navy">
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <nav aria-label="Other policies" className="mt-8 hidden border-t border-line pt-6 lg:block">
            <p className="text-xs tracking-[0.18em] text-gold-ink">OTHER POLICIES</p>
            <ul className="mt-4 grid gap-1 text-sm">
              {related
                .filter(([key]) => key !== slug)
                .map(([key, label]) => (
                  <li key={key}>
                    <Link href={`/${key}`} className="block py-1 text-mute hover:text-navy">
                      {label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        </aside>

        <div className="max-w-3xl">
          {page.sections.map((section) => (
            <section
              key={section.heading}
              id={anchor(section.heading)}
              className="scroll-mt-28 border-t border-line py-8 first:border-t-0 first:pt-0"
            >
              <h2 className="font-display text-4xl text-navy">{section.heading}</h2>
              <div className="mt-4 grid gap-4 text-sm leading-7 text-ink/80">
                {section.blocks.map((block, index) => (
                  <Block key={index} block={block} />
                ))}
              </div>
            </section>
          ))}

          <section className="mt-12 grid gap-8 rounded-[1.6rem] border border-line bg-white p-7 shadow-card sm:p-10 md:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="text-xs tracking-[0.22em] text-gold-ink">CONTACT</p>
              <h2 className="mt-3 font-display text-4xl text-navy">Questions or requests</h2>
              <p className="mt-4 text-sm leading-7 text-mute">
                Write to us about this page, to exercise your rights, or to raise a complaint.
              </p>
              <Button asChild className="mt-6" variant="primary">
                <a href={`mailto:${company.email}`}>Email us</a>
              </Button>
            </div>
            <ul className="grid content-center divide-y divide-line">
              <li className="flex items-start gap-4 py-4 first:pt-0">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy/5 text-navy">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs tracking-[0.18em] text-gold-ink">EMAIL</p>
                  <a
                    href={`mailto:${company.email}`}
                    className="mt-1 block break-words text-sm text-navy hover:underline"
                  >
                    {company.email}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-4 py-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy/5 text-navy">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs tracking-[0.18em] text-gold-ink">PHONE</p>
                  <a
                    href={`tel:${company.phone?.replace(/[^\d+]/g, "")}`}
                    className="mt-1 block text-sm text-navy hover:underline"
                  >
                    {company.phone}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-4 py-4 last:pb-0">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy/5 text-navy">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs tracking-[0.18em] text-gold-ink">ADDRESS</p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-6 text-navy">{company.address}</p>
                </div>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
}
