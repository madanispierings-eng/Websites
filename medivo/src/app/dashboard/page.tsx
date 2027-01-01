import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Bookmark, ChartColumn, CreditCard, Gift, History, LayoutGrid, Trash2 } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EmptyState } from "@/components/empty-state";
import { InviteFriends } from "@/components/invite-friends";
import { getDashboard } from "@/lib/data/dashboard";
import { getPreviewCourses } from "@/lib/data/learning";
import { getInvitation } from "@/lib/referrals";
import { container, contentSoon, euro, yearLabel } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { getEnvironment } from "@/lib/universities";
import { cn } from "@/lib/utils";
import { DeleteAccountForm } from "./delete-account-form";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Mijn dashboard", robots: { index: false, follow: false } };

const modeLabel: Record<string, string> = { topic: "Per onderwerp", mixed: "Gemengd", exam: "Tentamenmodus", incorrect: "Fout beantwoord" };
const date = (iso: string) => new Date(iso).toLocaleDateString("nl-NL", { day: "numeric", month: "long", timeZone: "Europe/Amsterdam" });
const fullDate = (iso: string) => new Date(iso).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Amsterdam" });

function Panel({ title, icon: Icon, children, className }: { title: string; icon: typeof History; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6", className)} aria-label={title}>
      <h2 className="flex items-center gap-2 font-semibold text-navy">
        <Icon className="size-[1.1rem] text-blue" aria-hidden="true" /> {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function DashboardPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/inloggen?volgende=/dashboard");
  const [data, invitation, { current }] = await Promise.all([getDashboard(viewer.user.id), getInvitation(viewer.user.id), getEnvironment()]);
  if (!data) redirect("/inloggen");
  const accuracy = data.attempts.answered ? Math.round((data.attempts.correct / data.attempts.answered) * 100) : null;
  const firstName = data.profile.fullName?.split(" ")[0];
  // A new student (nothing bought or opened yet) gets a clear way in: the courses and the free previews.
  const isNew = !data.purchases.length && !data.recent.length;
  const previews = isNew ? await getPreviewCourses() : [];

  return (
    <main id="inhoud" className={cn(container, "flex-1 py-10 lg:py-12")}>
      <Breadcrumbs back items={[{ label: "Mijn dashboard" }]} />
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-[-0.02em] text-navy">{firstName ? `Welkom, ${firstName}` : "Mijn dashboard"}</h1>
          <p className="mt-2 text-muted-ink">Je voortgang, opgeslagen vragen en aankopen op één plek.</p>
        </div>
        <Link
          href={current?.path ?? "/vakken"}
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy/90"
        >
          Naar de vakken <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {previews.length ? (
        <section aria-label="Aan de slag" className="mt-6 rounded-xl border border-accent-blue/30 bg-sky/50 p-5 sm:p-6">
          <h2 className="font-semibold text-navy">Nieuw hier? Probeer eerst gratis een college</h2>
          <p className="mt-1 text-sm text-muted-ink">Lees de samenvatting met controlevragen en maak de oefenvragen en flashcards, zonder te betalen.</p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {previews.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/vakken/${p.slug}/gratis-kijkje`}
                  className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-canvas"
                >
                  Gratis kijkje {p.title} <span className="font-normal text-muted-ink max-sm:hidden">· {p.lecture}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Beantwoorde vragen", value: data.attempts.answered.toLocaleString("nl-NL") },
          { label: "Juist beantwoord", value: data.attempts.correct.toLocaleString("nl-NL") },
          { label: "Score", value: accuracy === null ? "–" : `${accuracy}%` },
          { label: "Opgeslagen vragen", value: String(data.bookmarks.length) },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)]">
            <dt className="text-sm text-muted-ink">{s.label}</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums text-navy">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Recent bekeken vakken" icon={History}>
          {data.recent.length ? (
            <ul className="divide-y divide-line">
              {data.recent.map((c) => (
                <li key={c.slug}>
                  <Link href={`/vakken/${c.slug}`} className="flex items-center gap-3 py-3 text-sm hover:text-blue">
                    <span className="flex-1 font-medium text-navy">{c.title}</span>
                    <span className="text-xs text-muted-ink">{yearLabel(c.studyYear)}</span>
                    <ArrowRight className="size-4 text-navy/50" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nog geen vakken bekeken" className="py-8">
              <Link href={current?.path ?? "/vakken"} className="font-medium text-blue hover:underline">Kies een vak</Link> om te beginnen.
            </EmptyState>
          )}
        </Panel>

        <Panel title="Oefensessies" icon={ChartColumn}>
          {data.sessions.length ? (
            <ul className="divide-y divide-line text-sm">
              {data.sessions.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                  <span className="flex-1 font-medium text-navy">{s.courseTitle}</span>
                  <span className="text-muted-ink">{modeLabel[s.mode] ?? s.mode} · {s.total} vragen</span>
                  <span className="text-xs text-muted-ink">{date(s.startedAt)}{s.finished ? "" : " · niet afgerond"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nog geen oefensessies" className="py-8">Start een sessie vanuit een vak via &lsquo;Oefenen per onderwerp&rsquo;.</EmptyState>
          )}
        </Panel>

        <Panel title="Opgeslagen vragen" icon={Bookmark}>
          {data.bookmarks.length ? (
            <ul className="divide-y divide-line text-sm">
              {data.bookmarks.map((b) => (
                <li key={b.questionId} className="py-3">
                  <p className="line-clamp-2 text-navy">{b.stem}</p>
                  <Link href={`/vakken/${b.courseSlug}/oefenen`} className="mt-1 inline-block text-xs font-medium text-blue hover:underline">{b.courseTitle}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nog geen vragen gemarkeerd" className="py-8">Gebruik &lsquo;Markeer vraag&rsquo; tijdens het oefenen om een vraag te bewaren.</EmptyState>
          )}
        </Panel>

        <Panel title="Mijn aankopen" icon={CreditCard}>
          {data.purchases.length ? (
            <ul className="divide-y divide-line text-sm">
              {data.purchases.map((p) => {
                const active = !p.refunded && new Date(p.accessUntil) > new Date();
                return (
                  <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                    <div className="min-w-0">
                      <p className="font-medium text-navy">
                        {p.courseSlug && active ? <Link href={`/vakken/${p.courseSlug}`} className="hover:underline">{p.courseTitle}</Link> : p.courseTitle}
                      </p>
                      <p className="text-muted-ink">
                        {p.refunded ? "Terugbetaald" : p.courseSlug && contentSoon.includes(p.courseSlug) ? "Toegang gaat in zodra de inhoud beschikbaar is" : active ? `Toegang tot en met ${fullDate(p.accessUntil)}` : `Verlopen op ${fullDate(p.accessUntil)}`}
                      </p>
                    </div>
                    <p className="shrink-0 tabular-nums text-muted-ink">{euro(p.amount)} · {fullDate(p.boughtAt)}</p>
                  </li>
                );
              })}
            </ul>
          ) : data.subscriptions.length ? (
            <ul className="divide-y divide-line text-sm">
              {data.subscriptions.map((s) => (
                <li key={s.id} className="py-3">
                  <p className="font-medium text-navy">{s.product ?? "Aankoop"}</p>
                  <p className="text-muted-ink">
                    Status: {s.status}
                    {s.currentPeriodEnd ? ` · ${s.cancelAtPeriodEnd ? "loopt af op" : "verlengt op"} ${date(s.currentPeriodEnd)}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nog geen vakken gekocht" className="py-8">
              Je kunt de vakken bekijken en gratis inhoud gebruiken. <Link href={current?.path ?? "/vakken"} className="font-medium text-blue hover:underline">Naar de vakken</Link>
            </EmptyState>
          )}
        </Panel>
      </div>

      {invitation ? (
        <Panel title="Nodig een vriend uit" icon={Gift} className="mt-6">
          <InviteFriends url={invitation.url} balance={invitation.balance ? euro(invitation.balance / 100) : null} invited={invitation.invited} />
        </Panel>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="Mijn gegevens" icon={LayoutGrid}>
          <ProfileForm fullName={data.profile.fullName} studyYear={data.profile.studyYear} marketingOptIn={data.profile.marketingOptIn} email={viewer.user.email ?? ""} />
        </Panel>
        <Panel title="Account verwijderen" icon={Trash2} className="self-start">
          <DeleteAccountForm />
        </Panel>
      </div>
    </main>
  );
}
