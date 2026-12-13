"use client";

import { FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function ProductSearch() {
  const router = useRouter();
  const params = useSearchParams();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = new URLSearchParams();
    const q = String(form.get("q") || "");
    if (q) next.set("q", q);
    router.push(`/products?${next.toString()}`);
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
      <Field name="q" defaultValue={params.get("q") || ""} placeholder="Search products" aria-label="Search products" />
      <Button type="submit" variant="primary">
        Search
      </Button>
    </form>
  );
}
