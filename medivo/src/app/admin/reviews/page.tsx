import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { container } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AdminCrumbs } from "../_components/ui";
import { setReviewStatus } from "./actions";

export const metadata: Metadata = { title: "Reviews", robots: { index: false, follow: false } };

type Review = {
  id: string;
  updated_at: string;
  rating: number;
  body: string | null;
  display_name: string | null;
  may_publish: boolean;
  status: "nieuw" | "goedgekeurd" | "afgewezen";
  courses: { title: string } | null;
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("nl-NL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });

const average = (list: Review[]) =>
  list.length ? (list.reduce((s, r) => s + r.rating, 0) / list.length).toLocaleString("nl-NL", { maximumFractionDigits: 1 }) : "–";

export default async function ReviewsPage() {
  const supabase = (await createClient())!;
  const { data } = await supabase
    .from("course_reviews")
    .select("id, updated_at, rating, body, display_name, may_publish, status, courses(title)")
    .order("updated_at", { ascending: false })
    .limit(300);
  const reviews = (data ?? []) as unknown as Review[];
  const groups = [
    { title: "Nieuw", list: reviews.filter((r) => r.status === "nieuw") },
    { title: "Goedgekeurd", list: reviews.filter((r) => r.status === "goedgekeurd") },
    { title: "Afgewezen", list: reviews.filter((r) => r.status === "afgewezen") },
  ];

  return (
    <main id="inhoud" className={cn(container, "flex-1 py-10")}>
      <AdminCrumbs items={[{ label: "Reviews" }]} />
      <h1 className="mt-4 text-3xl font-bold tracking-[-0.02em] text-navy">Reviews</h1>
      <p className="mt-2 max-w-2xl text-muted-ink">
        Reviews van studenten die een vak hebben gekocht. Niets verschijnt vanzelf op de site; gebruik alleen reviews waarbij de student toestemming gaf om ze te tonen.
      </p>
      <p className="mt-4 text-sm text-navy">
        {reviews.length} {reviews.length === 1 ? "review" : "reviews"} · gemiddeld cijfer <span className="font-semibold tabular-nums">{average(reviews)}</span>
      </p>
      {groups.map((g) => (
        <section key={g.title} className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-muted-ink">{g.title} ({g.list.length})</h2>
          {g.list.length === 0 ? (
            <p className="mt-3 text-sm text-muted-ink">Geen reviews.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {g.list.map((r) => (
                <li key={r.id} className={cn("rounded-xl border border-line bg-white p-5", r.status === "afgewezen" && "opacity-70")}>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="rounded-md bg-navy px-2 py-0.5 text-sm font-bold tabular-nums text-white">{r.rating}</span>
                    <h3 className="min-w-0 flex-1 font-semibold text-navy">{r.courses?.title ?? "Vak verwijderd"}</h3>
                    <span className="text-xs tabular-nums text-muted-ink">{when(r.updated_at)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-ink">
                    {r.display_name || "Zonder naam"} · {r.may_publish ? "mag op de site" : "niet op de site tonen"}
                  </p>
                  {r.body ? <p className="mt-3 whitespace-pre-line leading-relaxed text-navy">{r.body}</p> : null}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(["goedgekeurd", "afgewezen", "nieuw"] as const)
                      .filter((s) => s !== r.status)
                      .map((s) => (
                        <form key={s} action={setReviewStatus}>
                          <input type="hidden" name="id" value={r.id} />
                          <input type="hidden" name="status" value={s} />
                          <button type="submit" className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-navy hover:bg-canvas">
                            {s === "goedgekeurd" ? "Goedkeuren" : s === "afgewezen" ? "Afwijzen" : "Terug naar nieuw"}
                          </button>
                        </form>
                      ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  );
}
