import { notFound } from "next/navigation";
import { selectionOpen } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";

/** Second lock behind the middleware: until the release only admins see these pages. */
export default async function SelectionLayout({ children }: { children: React.ReactNode }) {
  if (!selectionOpen && (await getViewer())?.role !== "admin") notFound();
  return children;
}
