import { cn } from "@/lib/utils";

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("h-9 w-9", className)} aria-hidden="true">
      <path d="M24 3.5 37 13.2v15.2L24 44.5 11 28.4V13.2L24 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M11 13.2 24 19.4 37 13.2M24 19.4V44.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M17.2 16.4 24 19.4 30.8 16.4" fill="none" stroke="#B99A62" strokeWidth="1.4" />
    </svg>
  );
}

export function Logo({ tone = "dark", compact = false }: { tone?: "dark" | "light"; compact?: boolean }) {
  return (
    <span className={cn("flex items-center gap-3", tone === "light" ? "text-white" : "text-navy")}>
      <Mark />
      <span className="leading-none">
        <span className="block font-display text-[15px] font-semibold tracking-[0.14em]">LAKSHMI</span>
        {!compact ? (
          <span
            className={cn("mt-1 block text-[10px] tracking-[0.28em]", tone === "light" ? "text-white/70" : "text-mute")}
          >
            ENTERPRISES
          </span>
        ) : null}
      </span>
    </span>
  );
}
