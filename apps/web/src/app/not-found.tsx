import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-xs tracking-[0.22em] text-gold">404</p>
        <h1 className="mt-3 font-display text-5xl text-navy">This page is not on the site.</h1>
        <Link href="/" className="mt-6 inline-block text-sm text-navy underline">Back to the homepage</Link>
      </div>
    </main>
  );
}
