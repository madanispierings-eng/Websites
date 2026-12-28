import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/components/city/city.css";
import { CityApp } from "@/components/city/ui/CityApp";
import { mayPlayCity } from "./access";

export const metadata: Metadata = {
  title: "MijnMedivo City",
  description: "Bouw je eigen universiteitsstad door geneeskunde te leren.",
  robots: { index: false, follow: false },
};

export default async function StadPage() {
  if (!(await mayPlayCity())) notFound();
  return <CityApp mode="preview" saveKey="preview" />;
}
