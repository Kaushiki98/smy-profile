"use client";
import { use } from "react";
import { AdminSection } from "@/components/admin/screens";
export default function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = use(params);
  return <AdminSection section={section} />;
}
