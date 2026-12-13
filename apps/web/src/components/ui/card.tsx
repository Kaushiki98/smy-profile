import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <article className={cn("rounded-[1.4rem] bg-white shadow-card", className)}>{children}</article>;
}
