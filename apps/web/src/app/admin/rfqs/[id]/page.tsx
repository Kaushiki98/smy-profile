"use client";
import { use } from "react";
import { RfqDesk } from "@/components/admin/screens";
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <RfqDesk id={id} />;
}
