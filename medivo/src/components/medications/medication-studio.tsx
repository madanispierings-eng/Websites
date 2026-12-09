"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, RotateCcw, Search, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CoreMedication, MedicationGroup } from "@/lib/data/core-medications";
import { parseSpans } from "@/lib/content/markup";
import { cn } from "@/lib/utils";

type Mode = "kies" | "flashcards" | "uitleg";

export function MedicationStudio({ groups, total }: { groups: MedicationGroup[]; total: number }) {
  const [mode, setMode] = useState<Mode>("kies");
  const all = useMemo(() => groups.flatMap((g) => g.medications), [groups]);
  const categories = useMemo(() => groups.map((g) => g.category), [groups]);

  if (mode === "flashcards") return <Flashcards all={all} categories={categories} onBack={() => setMode("kies")} />;
  if (mode === "uitleg") return <Uitleg groups={groups} onBack={() => setMode("kies")} />;

  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2">
        <ModeCard
          image="/images/onderdelen/flashcards.webp"
          title="Flashcards"
          body="De naam van het middel voorop, alles wat je moet kennen achterop. Oefen tot je ze allemaal kent."
          action="Start flashcards"
          onClick={() => setMode("flashcards")}
        />
        <ModeCard
          image="/images/onderdelen/kernmedicatie-uitleg.webp"
          title="Uitleg per middel"
          body="Lees per medicijn wat het is en hoe het werkt, met het werkingsmechanisme, de indicaties en de bijwerkingen."
          action="Bekijk de uitleg"
          onClick={() => setMode("uitleg")}
        />
      </div>
      <p className="mt-4 text-sm text-muted-ink">{total} middelen in {groups.length} groepen.</p>
    </div>
  );
}

function ModeCard({ image, title, body, action, onClick }: { image: string; title: string; body: string; action: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white text-left shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-lift)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue"
    >
      <div className="relative aspect-[16/7] overflow-hidden bg-sky">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt=""
          className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h2 className="text-lg font-semibold text-navy">{title}</h2>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-ink">{body}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue">
          {action}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
        </span>
      </div>
    </button>
  );
}

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};


/** Inline bold/italic within a medication text. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {parseSpans(text).map((s, j) => (
        <span key={j} className={cn(s.marks?.includes("bold") && "font-semibold text-navy", s.marks?.includes("italic") && "italic") || undefined}>
          {s.text}
        </span>
      ))}
    </>
  );
}

/**
 * Renders a medication text field: paragraphs (blank line), "### " subheadings and "- " bullet lists,
 * with inline **bold**. Plain one-line texts render exactly as before.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className={cn("space-y-2.5", className)}>
      {blocks.map((block, b) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        const out: React.ReactNode[] = [];
        let list: string[] = [];
        const flush = (key: string) => {
          if (!list.length) return;
          out.push(
            <ul key={key} className="list-disc space-y-1 pl-5 marker:text-blue/60">
              {list.map((li, k) => <li key={k}><Inline text={li} /></li>)}
            </ul>,
          );
          list = [];
        };
        lines.forEach((l, k) => {
          if (l.startsWith("- ")) { list.push(l.slice(2)); return; }
          flush(`l${b}-${k}`);
          if (l.startsWith("### ")) out.push(<p key={`h${b}-${k}`} className="pt-1 text-sm font-semibold text-navy">{l.slice(4)}</p>);
          else out.push(<p key={`p${b}-${k}`}><Inline text={l} /></p>);
        });
        flush(`l${b}-end`);
        return <div key={b} className="space-y-1.5">{out}</div>;
      })}
    </div>
  );
}

/** Splits the explanation into the short intro and its "### Kop" sections (e.g. Gebruik in de praktijk, Let op). */
function splitExplanation(text: string): { intro: string; sections: { title: string; body: string }[] } {
  const parts = text.split(/^### /m);
  const intro = parts[0].trim();
  const sections = parts.slice(1).map((p) => {
    const nl = p.indexOf("\n");
    return nl === -1 ? { title: p.trim(), body: "" } : { title: p.slice(0, nl).trim(), body: p.slice(nl + 1).trim() };
  });
  return { intro, sections };
}

function Fact({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-blue">{label}</dt>
      <dd className="mt-1 text-[0.95rem] leading-relaxed text-navy"><RichText text={text} /></dd>
    </div>
  );
}

function Facts({ m, className, withPractice = false }: { m: CoreMedication; className?: string; withPractice?: boolean }) {
  const extra = withPractice ? splitExplanation(m.explanation).sections.filter((x) => x.body) : [];
  return (
    <dl className={cn("space-y-4 text-left", className)}>
      <Fact label="Werkingsmechanisme" text={m.mechanism} />
      <Fact label="Indicatie(s)" text={m.indications} />
      {extra.filter((x) => x.title === "Plaats in de behandeling").map((x) => <Fact key={x.title} label={x.title} text={x.body} />)}
      <Fact label="Bijwerkingen" text={m.sideEffects} />
      {extra.filter((x) => x.title !== "Plaats in de behandeling").map((x) => <Fact key={x.title} label={x.title} text={x.body} />)}
    </dl>
  );
}

function Flashcards({ all, categories, onBack }: { all: CoreMedication[]; categories: string[]; onBack: () => void }) {
  const [filter, setFilter] = useState<string>("all");
  const pool = useMemo(() => (filter === "all" ? all : all.filter((m) => m.category === filter)), [all, filter]);
  const [deck, setDeck] = useState<CoreMedication[]>(() => shuffle(pool));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());

  // Reset the deck whenever the category filter changes.
  const filterRef = useRef(filter);
  useEffect(() => {
    if (filterRef.current !== filter) {
      filterRef.current = filter;
      setDeck(shuffle(pool));
      setI(0);
      setFlipped(false);
      setKnown(new Set());
    }
  }, [filter, pool]);

  const card = deck[i] ?? null;
  const restart = (cards: CoreMedication[] = pool) => { setDeck(shuffle(cards)); setI(0); setFlipped(false); setKnown(new Set()); };
  const advance = (markKnown: boolean) => {
    if (!card) return;
    if (markKnown) setKnown((k) => new Set(k).add(card.id));
    setFlipped(false);
    setI((n) => n + 1);
  };

  // Keyboard: space/enter flips, arrows navigate.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.closest("select, input, textarea, button")) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlipped((f) => !f); }
      else if (e.key === "ArrowRight") { setFlipped(false); setI((n) => Math.min(n + 1, deck.length)); }
      else if (e.key === "ArrowLeft") { setFlipped(false); setI((n) => Math.max(n - 1, 0)); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deck.length]);

  const done = i >= deck.length;
  const unknown = deck.filter((m) => !known.has(m.id));

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="text-navy">
          <ArrowLeft aria-hidden="true" /> Andere modus
        </Button>
        <label className="flex items-center gap-2 text-sm font-medium text-navy">
          Groep
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-9 rounded-lg border border-input bg-white px-3 text-sm text-navy"
          >
            <option value="all">Alle groepen</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>

      {done ? (
        <section className="rounded-xl border border-line bg-white p-8 text-center shadow-[var(--shadow-card)]">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success-ink">
            <Check className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-navy">Ronde klaar</h2>
          <p className="mt-1 text-sm text-muted-ink">
            Je markeerde {known.size} van {deck.length} als gekend.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {unknown.length ? (
              <Button type="button" onClick={() => restart(unknown)} className="font-semibold">
                <RotateCcw aria-hidden="true" /> Oefen de {unknown.length} overige
              </Button>
            ) : null}
            <Button type="button" variant={unknown.length ? "outline" : "default"} onClick={() => restart()} className="font-semibold">
              <Shuffle aria-hidden="true" /> Opnieuw, alles
            </Button>
          </div>
        </section>
      ) : card ? (
        <>
          <div className="mb-3 flex items-center justify-between gap-3 text-sm text-muted-ink">
            <span className="tabular-nums">Kaart {i + 1} van {deck.length}</span>
            <span className="tabular-nums">{known.size} gekend</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-sky" aria-hidden="true">
            <div className="h-full rounded-full bg-success transition-[width] duration-300" style={{ width: `${(i / deck.length) * 100}%` }} />
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-pressed={flipped}
            className="mt-4 flex min-h-[18rem] w-full flex-col items-center justify-center rounded-2xl border border-line bg-white px-6 py-8 text-center shadow-[var(--shadow-card)] transition-colors hover:border-[#c3d3e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue"
          >
            {!flipped ? (
              <>
                {/* Alleen de naam voorop: de groep/klasse zou het antwoord verklappen. */}
                <p className="text-2xl font-bold text-navy sm:text-3xl">{card.name}</p>
                <p className="mt-4 text-sm text-muted-ink">Tik of druk op spatie om om te draaien</p>
              </>
            ) : (
              <div className="w-full max-w-xl">
                <p className="text-lg font-semibold text-navy">{card.name}</p>
                <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.06em] text-muted-ink">
                  {card.subgroup ? `${card.category} · ${card.subgroup}` : card.category}
                </p>
                <Facts m={card} className="mt-3" />
              </div>
            )}
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <Button type="button" variant="ghost" disabled={i === 0} onClick={() => { setFlipped(false); setI((n) => Math.max(n - 1, 0)); }}>
              <ArrowLeft aria-hidden="true" /> Vorige
            </Button>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => advance(false)} className="border-line text-navy">Nog oefenen</Button>
              <Button type="button" onClick={() => advance(true)} className="font-semibold">
                <Check aria-hidden="true" /> Ik ken dit
              </Button>
            </div>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-ink">Geen middelen in deze groep.</p>
      )}
    </div>
  );
}

function Uitleg({ groups, onBack }: { groups: MedicationGroup[]; onBack: () => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const needle = q.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!needle) return groups;
    return groups
      .map((g) => ({
        category: g.category,
        medications: g.medications.filter((m) =>
          [m.name, m.category, m.subgroup ?? "", m.mechanism, m.indications, m.sideEffects, m.explanation]
            .join(" ").toLowerCase().includes(needle),
        ),
      }))
      .filter((g) => g.medications.length > 0);
  }, [groups, needle]);

  const allIds = useMemo(() => filtered.flatMap((g) => g.medications.map((m) => m.id)), [filtered]);
  const allOpen = allIds.length > 0 && allIds.every((id) => open.has(id));
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleAll = () => setOpen(allOpen ? new Set() : new Set(allIds));
  // While searching, show every match open so the result is visible right away.
  const isOpen = (id: string) => (needle ? true : open.has(id));

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="text-navy">
          <ArrowLeft aria-hidden="true" /> Andere modus
        </Button>
        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <label className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-ink" aria-hidden="true" />
            <span className="sr-only">Zoek een medicijn</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Zoek op naam, groep of werking…"
              className="h-10 w-full rounded-lg border border-input bg-white pl-9 pr-3 text-sm text-navy"
            />
          </label>
          {!needle ? (
            <Button type="button" variant="outline" onClick={toggleAll} className="h-10 shrink-0 border-line text-navy">
              {allOpen ? "Alles inklappen" : "Alles uitklappen"}
            </Button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-ink">Geen middelen gevonden voor “{q}”.</p>
      ) : (
        <div className="space-y-7">
          {filtered.map((g) => (
            <section key={g.category} aria-labelledby={`cat-${g.category}`}>
              <h2 id={`cat-${g.category}`} className="text-sm font-semibold uppercase tracking-[0.06em] text-muted-ink">{g.category}</h2>
              <ul className="mt-3 space-y-2">
                {g.medications.map((m) => {
                  const expanded = isOpen(m.id);
                  return (
                    <li key={m.id} className="overflow-hidden rounded-xl border border-line bg-white shadow-[var(--shadow-card)]">
                      <button
                        type="button"
                        onClick={() => toggle(m.id)}
                        aria-expanded={expanded}
                        className="flex w-full items-center gap-3 px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-blue sm:px-5"
                      >
                        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="font-semibold text-navy">{m.name}</span>
                          {m.subgroup ? <span className="rounded-full bg-sky px-2.5 py-0.5 text-xs font-medium text-blue">{m.subgroup}</span> : null}
                        </span>
                        <ChevronDown className={cn("size-5 shrink-0 text-muted-ink transition-transform duration-200", expanded && "rotate-180")} aria-hidden="true" />
                      </button>
                      {expanded ? (
                        <div className="border-t border-line px-4 pb-5 pt-4 sm:px-5">
                          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-ink">In het kort</p>
                          <RichText text={splitExplanation(m.explanation).intro} className="mt-1 text-base leading-relaxed text-navy" />
                          <Facts m={m} withPractice className="mt-5 rounded-lg border border-line bg-canvas p-4 sm:p-5" />
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
