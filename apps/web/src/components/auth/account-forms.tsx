"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Area, Field } from "@/components/ui/field";
import { ApiError, api } from "@/lib/api";
import { countries, indiaStates } from "@/lib/places";

const staff = new Set(["SUPER_ADMIN", "ADMIN", "SALES", "PROCUREMENT", "FINANCE"]);

function destination(roles: string[], next?: string | null) {
  if (next && next.startsWith("/")) {
    if (next.startsWith("/admin") && roles.some((role) => staff.has(role))) return next;
    if (next.startsWith("/buyer") && roles.includes("BUYER")) return next;
    if (next.startsWith("/supplier") && roles.includes("SUPPLIER")) return next;
  }
  if (roles.some((role) => staff.has(role))) return "/admin";
  if (roles.includes("SUPPLIER")) return "/supplier";
  return "/buyer";
}

export function AuthCard({ title, lede, children }: { title: string; lede: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto grid min-h-screen max-w-xl place-items-center px-5 py-12">
      <div className="w-full">
        <Link href="/">
          <Logo />
        </Link>
        <h1 className="mt-8 font-display text-4xl text-navy">{title}</h1>
        <p className="mt-3 text-sm leading-7 text-mute">{lede}</p>
        <div className="mt-8">{children}</div>
      </div>
    </main>
  );
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [mfaToken, setMfaToken] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      if (mfaToken) {
        const result = await api<{ user: { roles: string[] } }>("/auth/mfa/verify", {
          method: "POST",
          body: JSON.stringify({ mfaToken, code: form.get("code") }),
        });
        router.push(destination(result.user.roles, params.get("next")));
        return;
      }
      const result = await api<{ mfaRequired?: boolean; mfaToken?: string; user?: { roles: string[] } }>(
        "/auth/login",
        { method: "POST", body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) },
      );
      if (result.mfaRequired && result.mfaToken) {
        setMfaToken(result.mfaToken);
        return;
      }
      router.push(destination(result.user?.roles || [], params.get("next")));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      {mfaToken ? (
        <Field name="code" inputMode="numeric" required placeholder="6-digit code" aria-label="Authentication code" />
      ) : (
        <>
          <Field name="email" type="email" required placeholder="Email" aria-label="Email" />
          <Field name="password" type="password" required placeholder="Password" aria-label="Password" />
        </>
      )}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <Button disabled={pending} type="submit">
        {pending ? "Please wait…" : mfaToken ? "Verify code" : "Sign in"}
      </Button>
      <div className="flex justify-between text-sm">
        <Link href="/forgot-password" className="text-navy">
          Forgot password
        </Link>
        <Link href="/register/buyer" className="text-navy">
          Create a buyer account
        </Link>
      </div>
    </form>
  );
}

export function BuyerRegisterForm() {
  return <RegisterForm kind="buyer" endpoint="/auth/register/buyer" />;
}

export function SupplierRegisterForm() {
  return <RegisterForm kind="supplier" endpoint="/auth/register/supplier" />;
}

function RegisterForm({ kind, endpoint }: { kind: "buyer" | "supplier"; endpoint: string }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    try {
      const result = await api<{ devVerificationUrl?: string }>(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setMessage(
        result.devVerificationUrl
          ? `Account created. In this development environment, verify your email here: ${result.devVerificationUrl}`
          : "Account created. Check your email to verify the address. A member of the team will review the registration.",
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed");
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      {kind === "buyer" ? (
        <>
          <Field name="fullName" required placeholder="Full name" aria-label="Full name" />
          <Field name="companyName" required placeholder="Company name" aria-label="Company name" />
          <Field name="email" type="email" required placeholder="Email" aria-label="Email" />
          <Field name="phone" required placeholder="Mobile number" aria-label="Mobile number" />
          <CountryState />
          <Field name="city" required placeholder="City" aria-label="City" />
          <Area name="businessAddress" required placeholder="Business address" aria-label="Business address" />
          <Field name="businessType" required placeholder="Business type" aria-label="Business type" />
          <Field name="gstin" placeholder="GSTIN, optional" aria-label="GSTIN" />
          <Field
            name="registrationNumber"
            placeholder="Company registration, optional"
            aria-label="Company registration"
          />
        </>
      ) : (
        <>
          <Field name="supplierName" required placeholder="Supplier name" aria-label="Supplier name" />
          <Field name="companyName" required placeholder="Company name" aria-label="Company name" />
          <Field name="contactPerson" required placeholder="Contact person" aria-label="Contact person" />
          <Field name="email" type="email" required placeholder="Email" aria-label="Email" />
          <Field name="phone" required placeholder="Phone" aria-label="Phone" />
          <CountryState district />
          <Area name="address" required placeholder="Address" aria-label="Address" />
          <Field name="gstin" required placeholder="GSTIN" aria-label="GSTIN" />
          <Field name="pan" placeholder="PAN, optional" aria-label="PAN" />
          <Field
            name="registrationNumber"
            placeholder="Company registration, optional"
            aria-label="Company registration"
          />
          <Field name="businessCategory" required placeholder="Business category" aria-label="Business category" />
          <Field
            name="materialSourcingLocation"
            required
            placeholder="Material sourcing location"
            aria-label="Material sourcing location"
          />
        </>
      )}
      <Field name="password" type="password" required placeholder="Password" aria-label="Password" />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {message ? <p className="text-sm leading-6 text-navy">{message}</p> : null}
      <Button disabled={pending} type="submit">
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}

function CountryState({ district = false }: { district?: boolean }) {
  return (
    <>
      <select
        name="country"
        aria-label="Country"
        className="h-11 rounded-xl border border-line bg-white px-3 text-sm"
        defaultValue="India"
      >
        {countries.map(([code, name]) => (
          <option key={code}>{name}</option>
        ))}
      </select>
      <select name="state" aria-label="State" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
        {indiaStates.map((state) => (
          <option key={state}>{state}</option>
        ))}
      </select>
      {district ? <Field name="district" required placeholder="District" aria-label="District" /> : null}
    </>
  );
}

export function TokenForm({ mode }: { mode: "verify" | "forgot" | "reset" }) {
  const params = useSearchParams();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      if (mode === "forgot") {
        const result = await api<{ devResetUrl?: string }>("/auth/forgot-password", {
          method: "POST",
          body: JSON.stringify({ email: form.get("email") }),
        });
        setMessage(
          result.devResetUrl
            ? `If the account exists, a reset link was created: ${result.devResetUrl}`
            : "If an account exists for that email, a reset link has been sent.",
        );
      } else if (mode === "reset") {
        await api("/auth/reset-password", {
          method: "POST",
          body: JSON.stringify({ token: params.get("token"), password: form.get("password") }),
        });
        setMessage("Password updated. You can sign in.");
      } else {
        await api("/auth/verify-email", { method: "POST", body: JSON.stringify({ token: params.get("token") }) });
        setMessage("Email verified. You can sign in once the account is approved, or immediately if it already is.");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Request failed");
    }
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      {mode === "forgot" ? <Field name="email" type="email" required placeholder="Email" aria-label="Email" /> : null}
      {mode === "reset" ? (
        <Field name="password" type="password" required placeholder="New password" aria-label="New password" />
      ) : null}
      {mode === "verify" ? <p className="text-sm text-mute">This page confirms the link from your email.</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {message ? <p className="text-sm text-navy">{message}</p> : null}
      <Button type="submit">
        {mode === "forgot" ? "Send reset link" : mode === "reset" ? "Update password" : "Verify email"}
      </Button>
    </form>
  );
}
