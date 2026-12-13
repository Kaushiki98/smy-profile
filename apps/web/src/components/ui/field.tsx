import { cn } from "@/lib/utils";
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

export const Field = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn("h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink outline-none transition placeholder:text-mute/80 focus:border-gold", className)}
    {...props}
  />
));
Field.displayName = "Field";

export const Area = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn("min-h-28 w-full rounded-xl border border-line bg-white px-3 py-3 text-sm text-ink outline-none transition placeholder:text-mute/80 focus:border-gold", className)}
    {...props}
  />
));
Area.displayName = "Area";

export function Label({ children, hint }: { children: string; hint?: string }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium text-navy">{children}</span>
      {hint ? <span className="text-xs text-mute">{hint}</span> : null}
    </label>
  );
}
