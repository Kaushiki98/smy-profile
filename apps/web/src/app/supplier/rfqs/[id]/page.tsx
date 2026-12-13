"use client";
import { use } from "react";
import { SupplierAssignmentDetail } from "@/components/supplier/screens";
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <SupplierAssignmentDetail id={id} />;
}
