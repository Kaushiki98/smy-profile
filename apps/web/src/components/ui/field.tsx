import { cn } from "@/lib/utils";
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

export const Field = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-xl border border-[#7d8790] bg-white px-3 text-sm text-ink outline-none transition placeholder:text-mute focus:border-gold aria-[invalid=true]:border-red-700",
        className,
      )}
      {...props}
    />
  ),
);
Field.displayName = "Field";

export const Area = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "min-h-28 w-full rounded-xl border border-[#7d8790] bg-white px-3 py-3 text-sm text-ink outline-none transition placeholder:text-mute focus:border-gold aria-[invalid=true]:border-red-700",
        className,
      )}
      {...props}
    />
  ),
);
Area.displayName = "Area";

export function Label({ children, hint }: { children: string; hint?: string }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium text-navy">{children}</span>
      {hint ? <span className="text-xs text-mute">{hint}</span> : null}
    </label>
  );
}

// A visible label wrapped around a control, so the label stays on screen once the visitor starts typing.
export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid content-start gap-1.5 text-sm">
      <span className="font-medium text-navy">{label}</span>
      {children}
    </label>
  );
}
