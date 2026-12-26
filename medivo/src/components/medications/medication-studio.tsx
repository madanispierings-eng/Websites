"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, RotateCcw, Search, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CoreMedication, MedicationGroup } from "@/lib/data/core-medications";
import { parseSpans } from "@/lib/content/markup";
import { cn } from "@/lib/utils";
import { KernBar, SheetBody, SheetCard, SheetHeader, splitSections } from "@/components/study/info-sheet";

type Mode = "kies" | "flashcards" | "uitleg";

/**
 * `practiceGate`: shown instead of the flashcards when practising needs an account (the free preview for
 * visitors); the explanations stay readable.
 */
export function MedicationStudio({ groups, total, practiceGate }: { groups: MedicationGroup[]; total: number; practiceGate?: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("kies");
  const all = useMemo(() => groups.flatMap((g) => g.medications), [groups]);
  const categories = useMemo(() => groups.map((g) => g.category), [groups]);

  if (mode === "flashcards" && practiceGate) return <GateView onBack={() => setMode("kies")}>{practiceGate}</GateView>;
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

export function GateView({ onBack, children }: { onBack: () => void; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-5">
        <Button type="button" variant="ghost" onClick={onBack} className="text-navy">
          <ArrowLeft aria-hidden="true" /> Andere modus
        </Button>
      </div>
      {children}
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
export function RichText({ text, className, plain = false }: { text: string; className?: string; plain?: boolean }) {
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
          if (l.startsWith("- ")) {
            if (plain) out.push(<p key={`p${b}-${k}`}><Inline text={l.slice(2)} /></p>);
            else list.push(l.slice(2));
            return;
          }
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

/** The name as a title, with the agents ("zoals a, b") or else the class as the line below it. */
function medTitle(m: CoreMedication): { title: string; subtitle: string } {
  const zoals = m.name.match(/^(.*?)\s*\(zoals\s+([^)]+)\)\s*$/i);
  if (zoals) {
    const agents = zoals[2].split(/,\s*|\s+en\s+/).map((a) => a.charAt(0).toUpperCase() + a.slice(1));
    return { title: zoals[1], subtitle: agents.join(" · ") };
  }
  const cls = m.subgroup && m.subgroup !== m.name ? m.subgroup : m.category;
  return { title: m.name, subtitle: cls };
}

/** The first sentence of the plain-language intro, for a medication without its own kern line. */
const firstSentence = (text: string) => (text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text).trim();

/** The parts on the back of the card, i.e. what the student must be able to name before flipping. */
function recallItems(m: CoreMedication): string[] {
  const titles = splitSections(m.explanation).sections.filter((x) => x.body).map((x) => x.title);
  const has = (t: string) => titles.includes(t);
  return [
    "Werkingsmechanisme",
    "Indicaties",
    ...(has("Plaats in de behandeling") ? ["Plaats in de behandeling"] : []),
    "Bijwerkingen",
    ...titles.filter((t) => t !== "Plaats in de behandeling"),
  ];
}

function RecallList({ m }: { m: CoreMedication }) {
  return (
    <span className="mt-6 block w-full max-w-xs rounded-lg bg-canvas px-5 py-4 text-left">
      <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-blue">Wat je moet kunnen benoemen</span>
      <span className="mt-2 grid gap-y-1">
        {recallItems(m).map((it) => (
          <span key={it} className="flex gap-2 text-sm leading-snug text-navy">
            <span className="mt-[0.45em] size-1.5 shrink-0 rounded-full bg-blue/60" aria-hidden="true" />
            {it}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Everything to know about one medication, in cards: kern, mechanism, indications, place, side effects, practice, Let op. */
function MedicationSheet({ m }: { m: CoreMedication }) {
  const { intro, sections } = splitSections(m.explanation);
  const part = (title: string) => sections.find((x) => x.title === title && x.body);
  const plaats = part("Plaats in de behandeling");
  const rest = sections.filter((x) => x.body && x.title !== "Plaats in de behandeling");
  return (
    <SheetBody>
      <KernBar>{m.kern ?? firstSentence(intro)}</KernBar>
      <SheetCard title="Werkingsmechanisme"><RichText text={m.mechanism} /></SheetCard>
      <SheetCard title="Indicaties"><RichText text={m.indications} /></SheetCard>
      {plaats ? <SheetCard title={plaats.title}><RichText text={plaats.body} /></SheetCard> : null}
      <SheetCard title="Bijwerkingen"><RichText text={m.sideEffects} /></SheetCard>
      {rest.map((x) =>
        x.title === "Let op" ? (
          <SheetCard key={x.title} title="Let op" tone="warn"><RichText text={x.body} plain className="space-y-1" /></SheetCard>
        ) : (
          <SheetCard key={x.title} title={x.title}><RichText text={x.body} /></SheetCard>
        ),
      )}
    </SheetBody>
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
  // Shuffle the cards still to come; the cards already seen and the "gekend" count stay.
  const reshuffle = () => { setFlipped(false); setDeck((d) => [...d.slice(0, i), ...shuffle(d.slice(i))]); };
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
        <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" onClick={reshuffle} disabled={i >= deck.length - 1} className="h-9 border-line text-navy" title="Zet de kaarten die nog komen in een nieuwe willekeurige volgorde">
          <Shuffle aria-hidden="true" /> Schudden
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

          {!flipped ? (
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="mt-4 flex min-h-[18rem] w-full flex-col items-center justify-center rounded-2xl border border-line bg-white px-6 py-8 text-center shadow-[var(--shadow-card)] transition-colors hover:border-[#c3d3e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue"
            >
              {/* Alleen de naam voorop: de groep/klasse zou het antwoord verklappen. */}
              <span className="text-2xl font-bold text-navy sm:text-3xl">{card.name}</span>
              <RecallList m={card} />
              <span className="mt-6 text-sm text-muted-ink">Wat weet je ervan? Tik of druk op spatie om om te draaien</span>
            </button>
          ) : (
            <article className="mt-4 overflow-hidden rounded-2xl border border-sky-strong bg-white shadow-[var(--shadow-card)]">
              <SheetHeader title={medTitle(card).title} subtitle={medTitle(card).subtitle} className="border-b border-sky-strong">
                <Button type="button" variant="ghost" size="sm" onClick={() => setFlipped(false)} className="shrink-0 text-muted-ink">
                  <RotateCcw aria-hidden="true" /> <span className="max-sm:sr-only">Voorkant</span>
                </Button>
              </SheetHeader>
              <div className="p-3 sm:p-4">
                <MedicationSheet m={card} />
              </div>
            </article>
          )}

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
                    <li key={m.id} className={cn("overflow-hidden rounded-xl border bg-white shadow-[var(--shadow-card)]", expanded ? "border-sky-strong" : "border-line")}>
                      <button
                        type="button"
                        onClick={() => toggle(m.id)}
                        aria-expanded={expanded}
                        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-blue"
                      >
                        {expanded ? (
                          <SheetHeader title={medTitle(m).title} subtitle={medTitle(m).subtitle} className="border-b border-sky-strong">
                            <ChevronDown className="mt-1 size-5 shrink-0 rotate-180 text-navy transition-transform duration-200" aria-hidden="true" />
                          </SheetHeader>
                        ) : (
                          <span className="flex items-center gap-3 px-4 py-3.5 sm:px-6">
                            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
                              <span className="text-lg font-bold text-navy">{medTitle(m).title}</span>
                              {m.subgroup && m.subgroup !== medTitle(m).title ? <span className="rounded-full bg-sky px-2.5 py-0.5 text-xs font-medium text-blue">{m.subgroup}</span> : null}
                            </span>
                            <ChevronDown className="size-5 shrink-0 text-navy transition-transform duration-200" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                      {expanded ? (
                        <div className="p-3 sm:p-4">
                          <MedicationSheet m={m} />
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
