"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const KEY = "le_analytics_consent";

// Google Analytics loads only after the visitor accepts. With no GA id configured nothing renders.
export function Analytics({ id }: { id?: string }) {
  const [choice, setChoice] = useState<"granted" | "denied" | "unset" | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      setChoice(saved === "granted" || saved === "denied" ? saved : "unset");
    } catch {
      setChoice("unset");
    }
  }, []);

  useEffect(() => {
    const reopen = () => setChoice("unset");
    window.addEventListener("le:cookie-settings", reopen);
    return () => window.removeEventListener("le:cookie-settings", reopen);
  }, []);

  function decide(value: "granted" | "denied") {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* storage blocked: the choice lasts for this page view only */
    }
    setChoice(value);
  }

  if (!id || choice === null) return null;
  return (
    <>
      {choice === "granted" ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`}
          </Script>
        </>
      ) : null}
      {choice === "unset" ? (
        <div
          role="region"
          aria-label="Analytics cookies"
          className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-xl flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center"
        >
          <p className="flex-1 text-sm leading-6 text-ink/80">
            We would like to use analytics cookies to see which pages are useful. See the{" "}
            <Link href="/cookies" className="underline">
              cookie notice
            </Link>
            .
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => decide("denied")}>
              Decline
            </Button>
            <Button size="sm" onClick={() => decide("granted")}>
              Accept
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}
