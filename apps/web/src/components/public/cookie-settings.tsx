"use client";

// Lets a visitor change an earlier analytics choice. Shown only when analytics is configured.
export function CookieSettingsButton({ className }: { className?: string }) {
  if (!process.env.NEXT_PUBLIC_GA_ID) return null;
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("le:cookie-settings"))}>
      Cookie settings
    </button>
  );
}
