"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Eye, RotateCcw, Search, Shuffle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/medications/medication-studio";
import { KernBar, SheetBody, SheetCard, SheetHeader, isWarning, splitSections } from "@/components/study/info-sheet";
import type { Microbe, MicrobeImage } from "@/lib/data/microorganisms";
import { cn } from "@/lib/utils";

type Mode = "kies" | "flashcards" | "overzicht" | "herkenning";

/** The five things the student must know of every organism, in the order of the self-study table. */
const FIELDS = [
  { key: "clinical", label: "Infection and clinical presentation" },
  { key: "pathogenesis", label: "Pathogenesis and main virulence factors" },
  { key: "hostDefense", label: "Host defense disorder" },
  { key: "diagnostics", label: "Diagnostic tests" },
  { key: "treatment", label: "Treatment" },
] as const;

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function MicrobeStudio({ microbes }: { microbes: Microbe[] }) {
  const [mode, setMode] = useState<Mode>("kies");
  const table = useMemo(() => microbes.filter((m) => m.inTable), [microbes]);
  const categories = useMemo(() => [...new Set(table.map((m) => m.category))], [table]);
  const quizCount = useMemo(() => microbes.filter((m) => m.images.some((i) => i.quiz)).length, [microbes]);
  // A round in progress (kept in this browser) is offered to continue, also after leaving the page.
  const [saved, setSaved] = useState<SavedRound | null>(null);
  useEffect(() => {
    if (mode === "kies") setSaved(loadRound());
  }, [mode]);

  if (mode === "flashcards") return <Flashcards all={table} categories={categories} onBack={() => setMode("kies")} />;
  if (mode === "overzicht") return <Overzicht all={table} categories={categories} onBack={() => setMode("kies")} />;
  if (mode === "herkenning") return <Herkenning microbes={microbes} onBack={() => setMode("kies")} />;

  return (
    <div>
      <div className="grid gap-5 md:grid-cols-3">
        <ModeCard
          image="/images/onderdelen/flashcards.webp"
          title="Flashcards"
          body="Voorop het micro-organisme en wat je ervan moet kennen, achterop de antwoorden met beelden. Oefen tot je ze allemaal kent."
          action="Start flashcards"
          onClick={() => setMode("flashcards")}
        />
        <ModeCard
          image="/images/onderdelen/micro-organismen-overzicht.webp"
          title="Uitleg per micro-organisme"
          body="Klap een organisme open voor de uitleg, de vijf kolommen van de tabel en de beelden die je moet herkennen."
          action="Bekijk de uitleg"
          onClick={() => setMode("overzicht")}
        />
        {quizCount > 0 ? (
          <ModeCard
            image="/images/onderdelen/micro-organismen-herkenning.webp"
            title="Microorganism Image Recognition"
            body="Je ziet een microscopisch of klinisch beeld en typt welk micro-organisme het is. Wat je fout hebt, komt aan het eind terug."
            action={saved && saved.i < saved.deck.length ? `Ga verder (beeld ${saved.i + 1} van ${saved.deck.length})` : "Start beeldherkenning"}
            onClick={() => setMode("herkenning")}
          />
        ) : null}
      </div>
      <p className="mt-4 text-sm text-muted-ink">
        {table.length} micro-organismen in {categories.length} groepen
        {quizCount > 0 ? `, ${quizCount} met beelden om te herkennen` : ""}.
      </p>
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

function BackBar({ onBack, children }: { onBack: () => void; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <Button type="button" variant="ghost" onClick={onBack} className="text-navy">
        <ArrowLeft aria-hidden="true" /> Andere modus
      </Button>
      {children}
    </div>
  );
}

function GroupSelect({ value, onChange, categories }: { value: string; onChange: (v: string) => void; categories: string[] }) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-navy">
      Groep
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-lg border border-input bg-white px-3 text-sm text-navy"
      >
        <option value="all">Alle groepen</option>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
  );
}

/** A stored image with its caption; opens full size in a new tab, since details in a smear matter. */
function Figure({ img, className, showCaption = true }: { img: MicrobeImage; className?: string; showCaption?: boolean }) {
  return (
    <figure className={cn("overflow-hidden rounded-lg border border-line bg-white", className)}>
      <a href={img.src} target="_blank" rel="noreferrer" className="block bg-canvas" title="Open het beeld groot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img.src} alt={img.caption || "Beeld van het micro-organisme"} loading="lazy" className="mx-auto max-h-72 w-auto object-contain" />
      </a>
      {showCaption && (img.caption || img.source) ? (
        <figcaption className="border-t border-line px-3 py-2 text-xs leading-relaxed text-muted-ink">
          {img.caption}
          {img.source ? <span className="block text-[0.7rem] opacity-80">Bron: {img.source}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

const plainText = (t: string) => t.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1");
// Zinseinde = . ! ? na iets anders dan een losse hoofdletter (zodat "S. aureus" of "E. coli" niet afbreekt).
const firstSentence = (t: string) => (t.match(/^.*?(?<!\b[A-Z])[.!?](?=\s|$)/)?.[0] ?? t).trim();

/** The sheet of one organism, in the same layout as the medications and diseases: the gist, the pictures, the five columns as cards, then the explanation. */
function MicrobeSheet({ m }: { m: Microbe }) {
  const { intro, sections } = splitSections(m.explanation);
  const firstBody = intro || sections.find((x) => x.body)?.body || "";
  const kern = plainText(firstSentence(firstBody.split("\n").find((l) => l.trim() && !l.trim().startsWith("-")) ?? ""));
  return (
    <SheetBody>
      {kern ? <KernBar>{kern}</KernBar> : null}
      {m.images.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {m.images.map((img) => <Figure key={img.src} img={img} />)}
        </div>
      ) : null}
      {FIELDS.map((f) => (m[f.key] ? (
        <SheetCard key={f.key} title={f.label}><RichText text={m[f.key]} /></SheetCard>
      ) : null))}
      {intro ? <SheetCard title="Uitleg"><RichText text={intro} /></SheetCard> : null}
      {sections.filter((x) => x.body).map((x) => (
        <SheetCard key={x.title} title={x.title} tone={isWarning(x.title) ? "warn" : "plain"}><RichText text={x.body} /></SheetCard>
      ))}
    </SheetBody>
  );
}

// ---------- flashcards ----------

function Flashcards({ all, categories, onBack }: { all: Microbe[]; categories: string[]; onBack: () => void }) {
  const [filter, setFilter] = useState<string>("all");
  const pool = useMemo(() => (filter === "all" ? all : all.filter((m) => m.category === filter)), [all, filter]);
  const [deck, setDeck] = useState<Microbe[]>(() => shuffle(pool));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());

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
  const restart = (cards: Microbe[] = pool) => { setDeck(shuffle(cards)); setI(0); setFlipped(false); setKnown(new Set()); };
  // Shuffle the cards still to come; the cards already seen and the "gekend" count stay.
  const reshuffle = () => { setFlipped(false); setDeck((d) => [...d.slice(0, i), ...shuffle(d.slice(i))]); };
  const advance = (markKnown: boolean) => {
    if (!card) return;
    if (markKnown) setKnown((k) => new Set(k).add(card.id));
    setFlipped(false);
    setI((n) => n + 1);
  };

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.closest("select, input, textarea, button, a")) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlipped((f) => !f); }
      else if (e.key === "ArrowRight") { setFlipped(false); setI((n) => Math.min(n + 1, deck.length)); }
      else if (e.key === "ArrowLeft") { setFlipped(false); setI((n) => Math.max(n - 1, 0)); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deck.length]);

  const done = i >= deck.length;
  const unknown = deck.filter((m) => !known.has(m.id));
  const front = card?.images[0];

  return (
    <div>
      <BackBar onBack={onBack}>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={reshuffle} disabled={i >= deck.length - 1} className="h-9 border-line text-navy" title="Zet de kaarten die nog komen in een nieuwe willekeurige volgorde">
            <Shuffle aria-hidden="true" /> Schudden
          </Button>
          <GroupSelect value={filter} onChange={setFilter} categories={categories} />
        </div>
      </BackBar>

      {done ? (
        <section className="rounded-xl border border-line bg-white p-8 text-center shadow-[var(--shadow-card)]">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success-ink">
            <Check className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-navy">Ronde klaar</h2>
          <p className="mt-1 text-sm text-muted-ink">Je markeerde {known.size} van {deck.length} als gekend.</p>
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

          <div className={cn("mt-4 overflow-hidden rounded-2xl border bg-white shadow-[var(--shadow-card)]", flipped ? "border-sky-strong" : "border-line")}>
            {!flipped ? (
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="flex w-full flex-col items-center px-5 py-7 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue sm:px-8"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-ink">{card.category}</p>
                <p className="mt-1 text-2xl font-bold italic text-navy sm:text-3xl">{card.name}</p>
                {front ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={front.src} alt={front.caption || card.name} className="mt-5 max-h-56 w-auto rounded-lg border border-line object-contain" />
                ) : null}
                <p className="mt-6 text-sm font-semibold text-navy">Wat moet je hiervan kennen?</p>
                <ul className="mt-2 grid w-full max-w-xl gap-1.5 text-left text-sm text-navy sm:grid-cols-2">
                  {FIELDS.map((f) => (
                    <li key={f.key} className="rounded-lg border border-dashed border-[#c3d3e6] bg-canvas px-3 py-2">{f.label}</li>
                  ))}
                </ul>
                <p className="mt-5 text-sm text-muted-ink">Tik of druk op spatie om om te draaien</p>
              </button>
            ) : (
              <div>
                <SheetHeader title={card.name} subtitle={card.characteristics || undefined} italic className="border-b border-sky-strong">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setFlipped(false)} className="shrink-0 text-muted-ink">
                    <RotateCcw aria-hidden="true" /> <span className="max-sm:sr-only">Voorkant</span>
                  </Button>
                </SheetHeader>
                <div className="p-3 sm:p-4">
                  <MicrobeSheet m={card} />
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <Button type="button" variant="ghost" disabled={i === 0} onClick={() => { setFlipped(false); setI((n) => Math.max(n - 1, 0)); }}>
              <ArrowLeft aria-hidden="true" /> Vorige
            </Button>
            <div className="flex flex-wrap justify-end gap-2">
              {!flipped ? (
                <Button type="button" variant="outline" onClick={() => setFlipped(true)} className="border-line text-navy">
                  <Eye aria-hidden="true" /> Toon antwoord
                </Button>
              ) : null}
              <Button type="button" variant="outline" onClick={() => advance(false)} className="border-line text-navy">Nog oefenen</Button>
              <Button type="button" onClick={() => advance(true)} className="font-semibold">
                <Check aria-hidden="true" /> Ik ken dit
              </Button>
            </div>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-ink">Geen micro-organismen in deze groep.</p>
      )}
    </div>
  );
}

// ---------- overview ----------

function Overzicht({ all, categories, onBack }: { all: Microbe[]; categories: string[]; onBack: () => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const needle = q.trim().toLowerCase();
  const groups = useMemo(
    () =>
      categories
        .map((c) => ({
          category: c,
          microbes: all.filter(
            (m) =>
              m.category === c &&
              (!needle ||
                [m.name, ...m.aliases, m.characteristics, m.clinical, m.pathogenesis, m.hostDefense, m.diagnostics, m.treatment, m.explanation]
                  .join(" ").toLowerCase().includes(needle)),
          ),
        }))
        .filter((g) => g.microbes.length > 0),
    [all, categories, needle],
  );

  const allIds = useMemo(() => groups.flatMap((g) => g.microbes.map((m) => m.id)), [groups]);
  const allOpen = allIds.length > 0 && allIds.every((id) => open.has(id));
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const isOpen = (id: string) => (needle ? true : open.has(id));

  return (
    <div>
      <BackBar onBack={onBack}>
        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <label className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-ink" aria-hidden="true" />
            <span className="sr-only">Zoek een micro-organisme</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Zoek op naam, ziekte of middel…"
              className="h-10 w-full rounded-lg border border-input bg-white pl-9 pr-3 text-sm text-navy"
            />
          </label>
          {!needle ? (
            <Button type="button" variant="outline" onClick={() => setOpen(allOpen ? new Set() : new Set(allIds))} className="h-10 shrink-0 border-line text-navy">
              {allOpen ? "Alles inklappen" : "Alles uitklappen"}
            </Button>
          ) : null}
        </div>
      </BackBar>

      {groups.length === 0 ? (
        <p className="text-sm text-muted-ink">Geen micro-organismen gevonden voor “{q}”.</p>
      ) : (
        <div className="space-y-7">
          {groups.map((g) => (
            <section key={g.category} aria-label={g.category}>
              <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-muted-ink">{g.category}</h2>
              <ul className="mt-3 space-y-2">
                {g.microbes.map((m) => {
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
                          <SheetHeader title={m.name} subtitle={m.characteristics || undefined} italic className="border-b border-sky-strong">
                            <ChevronDown className="mt-1 size-5 shrink-0 rotate-180 text-navy transition-transform duration-200" aria-hidden="true" />
                          </SheetHeader>
                        ) : (
                          <span className="flex items-center gap-3 px-4 py-3.5 sm:px-6">
                            <span className="min-w-0 flex-1">
                              <span className="block text-lg font-bold italic text-navy">{m.name}</span>
                              {m.characteristics ? <span className="mt-0.5 block text-sm text-muted-ink">{m.characteristics}</span> : null}
                            </span>
                            <ChevronDown className="size-5 shrink-0 text-navy transition-transform duration-200" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                      {expanded ? (
                        <div className="p-3 sm:p-4">
                          <MicrobeSheet m={m} />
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

// ---------- image recognition ----------

function normalise(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[.,;:()'"/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** Abbreviates the genus ("staphylococcus aureus" also counts as "s aureus"). */
function variants(name: string): string[] {
  const n = normalise(name);
  const parts = n.split(" ");
  return parts.length === 2 ? [n, `${parts[0][0]} ${parts[1]}`] : [n];
}

type QuizItem = { key: string; microbe: Microbe; img: MicrobeImage; answer: string; accepted: string[] };

function quizItems(microbes: Microbe[]): QuizItem[] {
  return microbes.flatMap((m) =>
    m.images
      .filter((img) => img.quiz)
      .map((img) => {
        const answer = img.answer ?? m.name;
        // A combined row ("A / B") accepts each part, unless the image names its own species.
        const names = img.answer ? [img.answer, ...img.answerAliases] : [m.name, ...m.name.split(" / "), ...m.aliases];
        return { key: `${m.id}:${img.src}`, microbe: m, img, answer, accepted: [...new Set(names.flatMap(variants))] };
      }),
  );
}

function isCorrect(typed: string, accepted: string[]) {
  const t = normalise(typed);
  if (!t) return false;
  return accepted.some((c) => t === c || (c.length > 4 && distance(t, c) <= Math.max(1, Math.floor(c.length / 8))));
}

/** A round of image recognition, kept in localStorage so a student can leave and continue later. */
type SavedRound = { v: 1; filter: string; deck: string[]; i: number; wrong: string[]; score: number; typed: string; result: null | "goed" | "fout" };
const ROUND_KEY = "medivo:microbe-herkenning";

function loadRound(): SavedRound | null {
  try {
    const r = JSON.parse(localStorage.getItem(ROUND_KEY) ?? "null") as SavedRound | null;
    return r && r.v === 1 && Array.isArray(r.deck) && r.deck.length ? r : null;
  } catch {
    return null;
  }
}
function saveRound(r: SavedRound) {
  try {
    localStorage.setItem(ROUND_KEY, JSON.stringify(r));
  } catch {
    // Private mode or full storage: the round simply is not remembered.
  }
}

function Herkenning({ microbes, onBack }: { microbes: Microbe[]; onBack: () => void }) {
  const items = useMemo(() => quizItems(microbes), [microbes]);
  const categories = useMemo(() => [...new Set(items.map((x) => x.microbe.category))], [items]);
  // Continue the saved round when all its images still exist; otherwise start fresh.
  const [initial] = useState(() => {
    const r = loadRound();
    if (!r) return null;
    const byKey = new Map(items.map((x) => [x.key, x]));
    const deck = r.deck.map((k) => byKey.get(k));
    const wrong = r.wrong.map((k) => byKey.get(k));
    if (deck.some((x) => !x) || wrong.some((x) => !x)) return null;
    return { ...r, deck: deck as QuizItem[], wrong: wrong as QuizItem[] };
  });
  const [filter, setFilter] = useState(initial?.filter ?? "all");
  const pool = useMemo(() => (filter === "all" ? items : items.filter((x) => x.microbe.category === filter)), [items, filter]);
  const [deck, setDeck] = useState<QuizItem[]>(() => initial?.deck ?? shuffle(pool));
  const [i, setI] = useState(initial ? Math.min(initial.i, initial.deck.length) : 0);
  const [typed, setTyped] = useState(initial?.typed ?? "");
  const [result, setResult] = useState<null | "goed" | "fout">(initial?.result ?? null);
  const [wrong, setWrong] = useState<QuizItem[]>(initial?.wrong ?? []);
  const [score, setScore] = useState(initial?.score ?? 0);

  useEffect(() => {
    saveRound({ v: 1, filter, deck: deck.map((x) => x.key), i, wrong: wrong.map((x) => x.key), score, typed: result ? typed : "", result });
  }, [filter, deck, i, wrong, score, typed, result]);
  const input = useRef<HTMLInputElement>(null);
  const next = useRef<HTMLButtonElement>(null);

  const restart = (list: QuizItem[] = pool) => { setDeck(shuffle(list)); setI(0); setTyped(""); setResult(null); setWrong([]); setScore(0); };
  const filterRef = useRef(filter);
  useEffect(() => {
    if (filterRef.current !== filter) { filterRef.current = filter; restart(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, pool]);

  useEffect(() => {
    if (result) next.current?.focus({ preventScroll: true });
    else input.current?.focus({ preventScroll: true });
  }, [result, i]);

  const item = deck[i] ?? null;
  const done = i >= deck.length;

  const check = (giveUp = false) => {
    if (!item || result) return;
    if (!giveUp && !typed.trim()) return;
    const ok = !giveUp && isCorrect(typed, item.accepted);
    setResult(ok ? "goed" : "fout");
    if (ok) setScore((s) => s + 1);
    else setWrong((w) => [...w, item]);
  };
  const advance = () => { setI((n) => n + 1); setTyped(""); setResult(null); };

  return (
    <div>
      <BackBar onBack={onBack}>
        <GroupSelect value={filter} onChange={setFilter} categories={categories} />
      </BackBar>

      {done ? (
        <section className="rounded-xl border border-line bg-white p-8 text-center shadow-[var(--shadow-card)]">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success-ink">
            <Check className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-navy">Ronde klaar</h2>
          <p className="mt-1 text-sm text-muted-ink">Je herkende {score} van de {deck.length} beelden.</p>
          {wrong.length ? (
            <ul className="mx-auto mt-4 max-w-md space-y-1 text-left text-sm text-navy">
              {[...new Set(wrong.map((w) => w.answer))].map((n) => (
                <li key={n} className="flex items-center gap-2"><X className="size-4 shrink-0 text-danger" aria-hidden="true" /><span className="italic">{n}</span></li>
              ))}
            </ul>
          ) : null}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {wrong.length ? (
              <Button type="button" onClick={() => restart(wrong)} className="font-semibold">
                <RotateCcw aria-hidden="true" /> Oefen de {wrong.length} foute opnieuw
              </Button>
            ) : null}
            <Button type="button" variant={wrong.length ? "outline" : "default"} onClick={() => restart()} className="font-semibold">
              <Shuffle aria-hidden="true" /> Nieuwe ronde
            </Button>
          </div>
        </section>
      ) : item ? (
        <>
          <div className="mb-3 flex items-center justify-between gap-3 text-sm text-muted-ink">
            <span className="tabular-nums">Beeld {i + 1} van {deck.length}</span>
            <span className="flex items-center gap-3">
              <span className="tabular-nums">{score} goed</span>
              {i > 0 ? (
                <button type="button" onClick={() => restart()} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 font-medium text-accent-blue hover:bg-sky">
                  <RotateCcw className="size-3.5" aria-hidden="true" /> Opnieuw beginnen
                </button>
              ) : null}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-sky" aria-hidden="true">
            <div className="h-full rounded-full bg-success transition-[width] duration-300" style={{ width: `${(i / deck.length) * 100}%` }} />
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-card)]">
            <a href={item.img.src} target="_blank" rel="noreferrer" className="block border-b border-line bg-canvas p-3 sm:p-5" title="Open het beeld groot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={item.key} src={item.img.src} alt="Welk micro-organisme zie je?" className="mx-auto max-h-[26rem] w-auto rounded-lg object-contain shadow-[var(--shadow-card)]" />
            </a>
            <div className="p-5 sm:p-6">
              <form
                onSubmit={(e) => { e.preventDefault(); if (result) advance(); else check(); }}
                className="flex flex-col gap-2 sm:flex-row"
              >
                <label className="min-w-0 flex-1">
                  <span className="sr-only">Welk micro-organisme is dit?</span>
                  <input
                    ref={input}
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    disabled={!!result}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    placeholder="Welk micro-organisme is dit?"
                    className={cn(
                      "h-11 w-full rounded-lg border bg-white px-3 text-base text-navy",
                      result === "goed" ? "border-success bg-success-soft" : result === "fout" ? "border-danger bg-danger-soft" : "border-input",
                    )}
                  />
                </label>
                {!result ? (
                  <div className="flex gap-2">
                    <Button type="submit" disabled={!typed.trim()} className="h-11 flex-1 font-semibold sm:flex-none">Controleer</Button>
                    <Button type="button" variant="outline" onClick={() => check(true)} className="h-11 border-line text-navy">Weet ik niet</Button>
                  </div>
                ) : (
                  <Button ref={next} type="submit" className="h-11 font-semibold">
                    {i + 1 < deck.length ? "Volgende" : "Bekijk resultaat"} <ArrowRight aria-hidden="true" />
                  </Button>
                )}
              </form>
              {result ? (
                <div className={cn("mt-4 rounded-lg border p-4", result === "goed" ? "border-success bg-success-soft" : "border-danger bg-danger-soft")} role="status">
                  <p className="font-semibold text-navy">
                    {result === "goed" ? "Goed! " : "Het juiste antwoord: "}
                    <span className="italic">{item.answer}</span>
                  </p>
                  {item.img.caption ? <p className="mt-1 text-sm leading-relaxed text-navy">{item.img.caption}</p> : null}
                  {item.microbe.characteristics ? <p className="mt-1 text-sm text-muted-ink">{item.microbe.characteristics}</p> : null}
                  {item.microbe.quizSummary ? (
                    <RichText text={item.microbe.quizSummary} className="mt-3 border-t border-navy/10 pt-3 text-sm leading-relaxed text-navy" />
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-ink">Geen beelden in deze groep.</p>
      )}
    </div>
  );
}
