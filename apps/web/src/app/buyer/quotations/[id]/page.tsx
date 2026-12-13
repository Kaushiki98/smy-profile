"use client";
import { use } from "react";
import { BuyerQuoteDetail } from "@/components/buyer/screens";
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <BuyerQuoteDetail id={id} />;
}
