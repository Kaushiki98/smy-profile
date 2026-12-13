"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { api } from "@/lib/api";
import { cn, titleCase } from "@/lib/utils";

export type SessionUser = {
  id: string;
  email: string;
  fullName: string;
  status: string;
  companyId: string | null;
  companyStatus: string | null;
  companyType: string | null;
  roles: string[];
  permissions: string[];
  isDemonstration?: boolean;
};

export function PortalShell({
  area,
  links,
  children,
}: {
  area: string;
  links: Array<[string, string]>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  useEffect(() => {
    api<SessionUser>("/auth/me")
      .then(setUser)
      .catch(() => router.push("/login"));
  }, [router]);

  return (
    <div className="min-h-screen bg-canvas md:grid md:grid-cols-[16rem_1fr]">
      <aside className="border-b border-line bg-navy text-white md:min-h-screen md:border-b-0 md:border-r md:border-white/10">
        <div className="px-5 py-5">
          <Link href="/">
            <Logo tone="light" compact />
          </Link>
          <p className="mt-3 text-xs tracking-[0.18em] text-gold">{area}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-4 md:grid md:px-3">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white",
                pathname === href && "bg-white/10 text-white",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div>
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <p className="text-sm text-mute">{user ? user.fullName : "Loading account"}</p>
          <button
            className="text-sm text-navy"
            onClick={async () => {
              await api("/auth/logout", { method: "POST" });
              router.push("/");
            }}
          >
            Sign out
          </button>
        </header>
        <div className="px-5 py-6">
          {user?.isDemonstration ? (
            <p className="mb-4 rounded-2xl border border-gold/50 bg-white px-4 py-3 text-sm text-navy">
              This account includes labelled demonstration records. They are not commercial specifications.
            </p>
          ) : null}
          {user && user.status !== "ACTIVE" ? (
            <p className="mb-4 rounded-2xl bg-white px-4 py-3 text-sm text-navy">
              Account status: {titleCase(user.status)}. Trading actions open after approval.
            </p>
          ) : null}
          {children}
        </div>
      </div>
    </div>
  );
}

export function Badge({ value }: { value: string }) {
  const tone =
    value.includes("ACCEPT") || value === "APPROVED" || value === "COMPLETED" || value === "ACTIVE"
      ? "bg-emerald-50 text-emerald-900"
      : value.includes("REJECT") || value === "CANCELLED" || value === "EXPIRED"
        ? "bg-red-50 text-red-900"
        : "bg-navy/5 text-navy";
  return <span className={cn("rounded-full px-2.5 py-1 text-xs", tone)}>{titleCase(value)}</span>;
}

export function Empty({ children }: { children: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-line bg-white px-4 py-8 text-sm text-mute">{children}</p>
  );
}
