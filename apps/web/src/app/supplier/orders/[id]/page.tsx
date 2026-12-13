"use client";
import { use } from "react";
import { SupplierOrderDetail } from "@/components/supplier/screens";
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <SupplierOrderDetail id={id} />;
}
