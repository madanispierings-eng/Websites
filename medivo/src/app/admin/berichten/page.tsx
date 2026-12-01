import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { container } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AdminCrumbs } from "../_components/ui";
import { setMessageHandled } from "./actions";

export const metadata: Metadata = { title: "Berichten", robots: { index: false, follow: false } };

type Message = { id: string; created_at: string; name: string; email: string; subject: string; message: string; handled_at: string | null };

const when = (iso: string) =>
  new Date(iso).toLocaleString("nl-NL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });

export default async function MessagesPage() {
  const supabase = (await createClient())!;
  const { data } = await supabase
    .from("contact_messages")
    .select("id, created_at, name, email, subject, message, handled_at")
    .order("created_at", { ascending: false })
    .limit(200);
  const messages = (data ?? []) as Message[];
  const open = messages.filter((m) => !m.handled_at);
  const done = messages.filter((m) => m.handled_at);

  return (
    <main id="inhoud" className={cn(container, "flex-1 py-10")}>
      <AdminCrumbs items={[{ label: "Berichten" }]} />
      <h1 className="mt-4 text-3xl font-bold tracking-[-0.02em] text-navy">Berichten</h1>
      <p className="mt-2 max-w-2xl text-muted-ink">Vragen die via het contactformulier zijn binnengekomen. Antwoord per mail en zet het bericht daarna op afgehandeld.</p>
      {[{ title: `Open (${open.length})`, list: open }, { title: `Afgehandeld (${done.length})`, list: done }].map((g) => (
        <section key={g.title} className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-muted-ink">{g.title}</h2>
          {g.list.length === 0 ? (
            <p className="mt-3 text-sm text-muted-ink">Geen berichten.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {g.list.map((m) => (
                <li key={m.id} className={cn("rounded-xl border border-line bg-white p-5", m.handled_at && "opacity-70")}>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="min-w-0 flex-1 font-semibold text-navy">{m.subject}</h3>
                    <span className="text-xs tabular-nums text-muted-ink">{when(m.created_at)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-ink">
                    {m.name} ·{" "}
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="font-medium text-blue hover:underline">{m.email}</a>
                  </p>
                  <p className="mt-3 whitespace-pre-line leading-relaxed text-navy">{m.message}</p>
                  <form action={setMessageHandled} className="mt-4">
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="handled" value={m.handled_at ? "0" : "1"} />
                    <button type="submit" className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-navy hover:bg-canvas">
                      {m.handled_at ? "Terug naar open" : "Markeer als afgehandeld"}
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  );
}
