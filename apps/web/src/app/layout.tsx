import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Lakshmi Enterprises | Quartz & Mineral Trading", template: "%s · Lakshmi Enterprises" },
  description: "Lakshmi Enterprises trades quartz and industrial minerals for buyers in India and overseas. Pure Minerals. Trusted Partnerships. Global Supply.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Lakshmi Enterprises | Quartz & Mineral Trading",
    description: "Connecting quality quartz and industrial minerals to industries worldwide.",
    url: siteUrl,
    siteName: "Lakshmi Enterprises",
    images: [{ url: "/media/hero-quartz.jpg", width: 1200, height: 675, alt: "White quartz mineral" }],
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <html lang="en">
      <body className={`${inter.variable} ${manrope.variable} font-sans`}>
        {children}
        {ga ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}</Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
