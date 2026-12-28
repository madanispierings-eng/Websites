import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { testbenchOpen } from "../access";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Teststand", robots: { index: false, follow: false } };

export default function TeststandLayout({ children }: { children: React.ReactNode }) {
  if (!testbenchOpen()) notFound();
  return children;
}
