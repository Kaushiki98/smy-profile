import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-xs tracking-[0.22em] text-gold-ink">404</p>
        <h1 className="mt-3 font-display text-4xl text-navy">This page is not on the site.</h1>
        <Link href="/" className="mt-6 inline-block text-sm text-navy underline">
          Back to the homepage
        </Link>
      </div>
    </main>
  );
}
