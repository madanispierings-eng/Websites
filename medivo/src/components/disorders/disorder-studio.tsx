"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleCheck, CircleX, RotateCcw, Search, Shuffle } from "lucide-react";
import { MarkupText } from "@/components/markup-text";
import { Button } from "@/components/ui/button";
import type { Disorder, DisorderLevel, DisorderScheme, DisorderTheme, ExamCase } from "@/lib/data/disorders";
import { GateView } from "@/components/medications/medication-studio";
import { KernBar, SheetBody, SheetCard, SheetHeader, isWarning, splitSections } from "@/components/study/info-sheet";
import { cn } from "@/lib/utils";

type Mode = "kies" | "overzicht" | "flashcards" | "casussen";

/** Default niveaulijst (Vraagstukken Buik); a course can bring its own via its disorder scheme. */
const DEFAULT_LEVELS: DisorderScheme["levels"] = {
  1: {
    short: "Niveau 1",
    tag: "volledig kennen",
    what: "Epidemiologie, pathogenese, klinisch beeld, diagnostiek, differentiaaldiagnose, de meest gangbare therapie en de prognose.",
  },
  2: {
    short: "Niveau 2",
    tag: "herkennen voor de DD",
    what: "De klinische presentatie kunnen betrekken bij het opstellen van een differentiaaldiagnose.",
  },
};

type Ctx = { levels: DisorderScheme["levels"]; one: string; many: string };
const SchemeCtx = createContext<Ctx>({ levels: DEFAULT_LEVELS, one: "thema", many: "thema's" });
const useScheme = () => useContext(SchemeCtx);
const levelKeys = (levels: Ctx["levels"]) => ([1, 2, 3] as const).filter((l) => levels[l]);

/** `practiceGate`: shown instead of the flashcards and cases when practising needs an account; the overview stays readable. */
export function DisorderStudio({ themes, scheme, storageKey, practiceGate }: { themes: DisorderTheme[]; scheme?: DisorderScheme | null; storageKey: string; practiceGate?: React.ReactNode }) {
  const ctx = useMemo<Ctx>(
    () => ({ levels: scheme?.levels ?? DEFAULT_LEVELS, one: scheme?.groupNoun?.[0] ?? "thema", many: scheme?.groupNoun?.[1] ?? "thema's" }),
    [scheme],
  );
  return (
    <SchemeCtx.Provider value={ctx}>
      <Studio themes={themes} storageKey={storageKey} practiceGate={practiceGate} />
    </SchemeCtx.Provider>
  );
}

function Studio({ themes, storageKey, practiceGate }: { themes: DisorderTheme[]; storageKey: string; practiceGate?: React.ReactNode }) {
  const { levels, one, many } = useScheme();
  const keys = levelKeys(levels);
  const [mode, setMode] = useState<Mode>("kies");
  const roundKey = `medivo:casussen:${storageKey}`;
  // A case round in progress (kept in this browser) is offered to continue, also after leaving the page.
  const [saved, setSaved] = useState<SavedCases | null>(null);
  useEffect(() => {
    if (mode === "kies") setSaved(loadCases(roundKey));
  }, [mode, roundKey]);
  const unique = useMemo(() => {
    const seen = new Map<string, Disorder>();
    for (const t of themes) for (const d of t.disorders) if (!seen.has(d.id)) seen.set(d.id, d);
    return [...seen.values()];
  }, [themes]);
  const themeLabels = useMemo(() => new Map(themes.map((t) => [t.id, t.label])), [themes]);

  if (mode === "overzicht") return <Overzicht themes={themes} themeLabels={themeLabels} onBack={() => setMode("kies")} />;
  if ((mode === "flashcards" || mode === "casussen") && practiceGate) return <GateView onBack={() => setMode("kies")}>{practiceGate}</GateView>;
  if (mode === "flashcards") return <Flashcards themes={themes} all={unique} themeLabels={themeLabels} onBack={() => setMode("kies")} />;
  if (mode === "casussen") return <Cases themes={themes} all={unique} roundKey={roundKey} onBack={() => setMode("kies")} />;

  const nCases = unique.reduce((n, d) => n + d.cases.length, 0);
  return (
    <div>
      <div className={cn("grid gap-5 sm:grid-cols-2", nCases > 0 && "lg:grid-cols-3")}>
        <ModeCard
          image="/images/onderdelen/ziektebeelden.webp"
          title={`Overzicht per ${one}`}
          body={`Klap een ${one} open voor de ziektebeelden die erbij horen, en een ziektebeeld voor de uitleg op het niveau dat je moet kennen.`}
          action="Bekijk het overzicht"
          onClick={() => setMode("overzicht")}
        />
        <ModeCard
          image="/images/onderdelen/flashcards.webp"
          title="Flashcards"
          body={`Het ziektebeeld voorop, de uitleg in de diepte die je moet kennen achterop. Per ${one} of alles door elkaar.`}
          action="Start flashcards"
          onClick={() => setMode("flashcards")}
        />
        {nCases > 0 ? (
          <ModeCard
            image="/images/onderdelen/oefenen.webp"
            title="Casussen oefenen"
            body="Korte casussen zoals op het tentamen: herken het ziektebeeld en beantwoord vragen over diagnostiek, beleid en complicaties. Daarna zie je waarom."
            action={saved && saved.i < saved.deck.length ? `Ga verder (vraag ${saved.i + 1} van ${saved.deck.length})` : `Start met ${nCases} vragen`}
            onClick={() => setMode("casussen")}
          />
        ) : null}
      </div>

      <section aria-labelledby="niveaus" className="mt-6 rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 id="niveaus" className="text-base font-semibold text-navy">Hoe goed moet je een ziektebeeld kennen?</h2>
        <p className="mt-1 text-sm text-muted-ink">
          {unique.length} ziektebeelden in {themes.length} {many}. Bij elk ziektebeeld staat het niveau uit de ziektebeeldenlijst van het vak.
        </p>
        <dl className={cn("mt-4 grid gap-3 sm:grid-cols-2", keys.length > 2 && "lg:grid-cols-3")}>
          {keys.map((l) => (
            <div key={l} className="rounded-lg bg-canvas p-4">
              <dt className="flex flex-wrap items-center gap-2">
                <LevelBadge level={l} />
                <span className="text-sm text-muted-ink tabular-nums">{unique.filter((d) => d.level === l).length} ziektebeelden</span>
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-navy">{levels[l]?.what}</dd>
            </div>
          ))}
        </dl>
      </section>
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

function LevelBadge({ level, compact = false }: { level: DisorderLevel | null; compact?: boolean }) {
  const { levels } = useScheme();
  if (level === null || !levels[level]) {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-muted-ink">
        {compact ? "Geen niveau" : "Niveau niet vermeld"}
      </span>
    );
  }
  const l = levels[level];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        level === 1 ? "bg-navy text-white" : level === 2 ? "bg-sky text-blue" : "border border-line bg-white text-muted-ink",
      )}
    >
      {l.short}
      {compact ? null : <span className="font-medium opacity-85">· {l.tag}</span>}
    </span>
  );
}

/** The level as plain text, for the tinted header of a sheet. */
function LevelLine({ level }: { level: DisorderLevel | null }) {
  const { levels } = useScheme();
  const l = level !== null ? levels[level] : undefined;
  if (!l) return <span>Niet in de niveaulijst</span>;
  return (
    <span>
      <span className="font-semibold">{l.short}</span> · {l.tag}
    </span>
  );
}

/** What the student must know for this disease, as a sheet: kern, level, key points, then each part in its own card. */
function DisorderBody({ d, themeLabels, currentTheme, idPrefix }: { d: Disorder; themeLabels: Map<string, string>; currentTheme?: string; idPrefix: string }) {
  const { levels } = useScheme();
  const lv = d.level ? levels[d.level] : undefined;
  const others = d.themeIds.filter((t) => t !== currentTheme).map((t) => themeLabels.get(t)).filter(Boolean);
  const { intro, sections } = splitSections(d.explanation);
  return (
    <SheetBody>
      <KernBar>{d.summary}</KernBar>
      <p className="px-1 text-sm leading-relaxed text-muted-ink">
        {lv ? (
          <>
            <strong className="font-semibold text-navy">Wat moet je kennen? </strong>
            {lv.what}
          </>
        ) : (
          "Dit ziektebeeld staat in de themalijst, maar niet in de niveaulijst. De uitleg is daarom volledig, zoals bij niveau 1."
        )}
      </p>
      {d.keyPoints.length ? (
        <SheetCard title="Kernpunten">
          <ul className="space-y-1.5">
            {d.keyPoints.map((k, i) => (
              <li key={i} className="flex gap-2.5">
                <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />
                <span>{k}</span>
              </li>
            ))}
          </ul>
        </SheetCard>
      ) : null}
      {intro ? (
        <SheetCard>
          <MarkupText source={intro} idPrefix={`${idPrefix}-0`} />
        </SheetCard>
      ) : null}
      {sections.map((x, k) => (
        <SheetCard key={`${k}-${x.title}`} title={x.title} tone={isWarning(x.title) ? "warn" : "plain"}>
          <MarkupText source={x.body} idPrefix={`${idPrefix}-${k + 1}`} />
        </SheetCard>
      ))}
      {others.length ? <p className="px-1 text-xs text-muted-ink">Komt ook terug bij {others.join(", ")}.</p> : null}
    </SheetBody>
  );
}

/** The parts the explanation covers (its ### headings), i.e. what the student must be able to name. */
const recallItems = (d: Disorder) =>
  [...d.explanation.matchAll(/^###\s+(.+?)\s*$/gm)].map((m) => m[1].replace(/:.*$/, "").replace(/\s*\([^)]*\)\s*$/, "").trim());

function RecallList({ d }: { d: Disorder }) {
  const items = recallItems(d);
  return (
    <span className="mt-6 block w-full max-w-xs rounded-lg bg-canvas px-5 py-4 text-left">
      <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-blue">Wat je moet kunnen benoemen</span>
      {items.length ? (
        <span className="mt-2 grid gap-y-1">
          {items.map((it) => (
            <span key={it} className="flex gap-2 text-sm leading-snug text-navy">
              <span className="mt-[0.45em] size-1.5 shrink-0 rounded-full bg-blue/60" aria-hidden="true" />
              {it}
            </span>
          ))}
        </span>
      ) : (
        <span className="mt-2 block text-sm leading-snug text-navy">Wat het is en wanneer je eraan denkt.</span>
      )}
    </span>
  );
}

const matches = (d: Disorder, needle: string) =>
  [d.name, d.summary, d.keyPoints.join(" "), d.explanation].join(" ").toLowerCase().includes(needle);

function Overzicht({ themes, themeLabels, onBack }: { themes: DisorderTheme[]; themeLabels: Map<string, string>; onBack: () => void }) {
  const { levels, many } = useScheme();
  const Many = many.charAt(0).toUpperCase() + many.slice(1);
  const [q, setQ] = useState("");
  const [openThemes, setOpenThemes] = useState<Set<string>>(new Set());
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());
  const needle = q.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!needle) return themes;
    return themes
      .map((t) => ({ ...t, disorders: t.disorders.filter((d) => matches(d, needle)) }))
      .filter((t) => t.disorders.length > 0);
  }, [themes, needle]);

  const allThemesOpen = themes.every((t) => openThemes.has(t.id));
  const toggleIn = (setter: typeof setOpenThemes, key: string) =>
    setter((s) => { const n = new Set(s); if (n.has(key)) n.delete(key); else n.add(key); return n; });
  // While searching, every theme with a hit is open so the results are visible at once.
  const themeOpen = (id: string) => (needle ? true : openThemes.has(id));

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="text-navy">
          <ArrowLeft aria-hidden="true" /> Andere modus
        </Button>
        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <label className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-ink" aria-hidden="true" />
            <span className="sr-only">Zoek een ziektebeeld</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Zoek een ziektebeeld of symptoom…"
              className="h-10 w-full rounded-lg border border-input bg-white pl-9 pr-3 text-sm text-navy"
            />
          </label>
          {!needle ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpenThemes(allThemesOpen ? new Set() : new Set(themes.map((t) => t.id)))}
              className="h-10 shrink-0 border-line text-navy"
            >
              {allThemesOpen ? `${Many} inklappen` : `${Many} uitklappen`}
            </Button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-ink">Geen ziektebeelden gevonden voor “{q}”.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => {
            const open = themeOpen(t.id);
            const perLevel = levelKeys(levels)
              .map((l) => [levels[l]!.short.charAt(0).toLowerCase() + levels[l]!.short.slice(1), t.disorders.filter((d) => d.level === l).length] as const)
              .filter(([, n]) => n > 0)
              .map(([name, n]) => ` · ${n} ${name}`)
              .join("");
            return (
              <section key={t.id} className="overflow-hidden rounded-xl border border-line bg-white shadow-[var(--shadow-card)]">
                <h2>
                  <button
                    type="button"
                    onClick={() => toggleIn(setOpenThemes, t.id)}
                    aria-expanded={open}
                    className="flex w-full items-center gap-4 px-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-blue sm:px-6 sm:py-5"
                  >
                    <span className="min-w-0 flex-1">
                      {t.title ? <span className="mb-0.5 block text-xs font-semibold uppercase tracking-[0.06em] text-blue">{t.label}</span> : null}
                      <span className="block text-lg font-semibold text-navy">{t.title || t.label}</span>
                      <span className="mt-1 block text-sm text-muted-ink tabular-nums">
                        {t.disorders.length} {t.disorders.length === 1 ? "ziektebeeld" : "ziektebeelden"}
                        {needle ? " gevonden" : perLevel}
                      </span>
                    </span>
                    <ChevronDown className={cn("size-5 shrink-0 text-muted-ink transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} aria-hidden="true" />
                  </button>
                </h2>
                {open ? (
                  <ul className="space-y-2 border-t border-line bg-canvas/60 p-3 sm:p-4">
                    {t.disorders.map((d) => {
                      const key = `${t.id}:${d.id}`;
                      const expanded = openItems.has(key);
                      return (
                        <li key={key} className={cn("overflow-hidden rounded-xl border bg-white", expanded ? "border-sky-strong shadow-[var(--shadow-card)]" : "border-line")}>
                          <button
                            type="button"
                            onClick={() => toggleIn(setOpenItems, key)}
                            aria-expanded={expanded}
                            className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-blue"
                          >
                            {expanded ? (
                              <SheetHeader title={d.name} subtitle={<LevelLine level={d.level} />} className="border-b border-sky-strong">
                                <ChevronDown className="mt-1 size-5 shrink-0 rotate-180 text-navy" aria-hidden="true" />
                              </SheetHeader>
                            ) : (
                              <span className="flex items-center gap-3 px-4 py-3">
                                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
                                  <span className="font-semibold text-navy">{d.name}</span>
                                  <LevelBadge level={d.level} compact />
                                </span>
                                <ChevronDown className="size-5 shrink-0 text-muted-ink" aria-hidden="true" />
                              </span>
                            )}
                          </button>
                          {expanded ? (
                            <div className="p-3 sm:p-4">
                              <DisorderBody d={d} themeLabels={themeLabels} currentTheme={t.id} idPrefix={`zb-${t.id.slice(0, 4)}-${d.slug}`} />
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </section>
            );
          })}
        </div>
      )}
    </div>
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

function Flashcards({ themes, all, themeLabels, onBack }: { themes: DisorderTheme[]; all: Disorder[]; themeLabels: Map<string, string>; onBack: () => void }) {
  const { levels, one, many } = useScheme();
  const [theme, setTheme] = useState<string>("all");
  const [level, setLevel] = useState<string>("all");
  const pool = useMemo(() => {
    const base = theme === "all" ? all : (themes.find((t) => t.id === theme)?.disorders ?? []);
    return level === "all" ? base : base.filter((d) => String(d.level) === level);
  }, [all, themes, theme, level]);
  const [deck, setDeck] = useState<Disorder[]>(() => shuffle(pool));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const topRef = useRef<HTMLDivElement>(null);

  // A new filter starts a fresh, shuffled round.
  const poolRef = useRef(pool);
  useEffect(() => {
    if (poolRef.current !== pool) {
      poolRef.current = pool;
      setDeck(shuffle(pool));
      setI(0);
      setFlipped(false);
      setKnown(new Set());
    }
  }, [pool]);

  const card = deck[i] ?? null;
  const restart = (cards: Disorder[] = pool) => { setDeck(shuffle(cards)); setI(0); setFlipped(false); setKnown(new Set()); };
  // Shuffle the cards still to come; the cards already seen and the "gekend" count stay.
  const reshuffle = () => { setFlipped(false); setDeck((d) => [...d.slice(0, i), ...shuffle(d.slice(i))]); };
  const go = (next: number) => {
    setFlipped(false);
    setI(next);
    // The back can be long: bring the next card's front into view.
    topRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const advance = (markKnown: boolean) => {
    if (!card) return;
    if (markKnown) setKnown((k) => new Set(k).add(card.id));
    go(i + 1);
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
  const unknown = deck.filter((d) => !known.has(d.id));
  const selectCls = "h-9 rounded-lg border border-input bg-white px-3 text-sm text-navy";

  return (
    <div ref={topRef} className="scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="text-navy">
          <ArrowLeft aria-hidden="true" /> Andere modus
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" onClick={reshuffle} disabled={i >= deck.length - 1} className="h-9 border-line text-navy" title="Zet de kaarten die nog komen in een nieuwe willekeurige volgorde">
            <Shuffle aria-hidden="true" /> Schudden
          </Button>
          <label className="flex items-center gap-2 text-sm font-medium text-navy">
            {one.charAt(0).toUpperCase() + one.slice(1)}
            <select value={theme} onChange={(e) => setTheme(e.target.value)} className={cn(selectCls, "max-w-[15rem]")}>
              <option value="all">Alle {many} door elkaar</option>
              {themes.map((t) => (
                <option key={t.id} value={t.id}>{t.title ? `${t.label}: ${t.title}` : t.label}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-navy">
            Niveau
            <select value={level} onChange={(e) => setLevel(e.target.value)} className={selectCls}>
              <option value="all">Alle</option>
              {levelKeys(levels).map((l) => (
                <option key={l} value={l}>{levels[l]!.short}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {done && deck.length ? (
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
            <div className="h-full rounded-full bg-success transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(i / deck.length) * 100}%` }} />
          </div>

          {!flipped ? (
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="mt-4 flex min-h-[18rem] w-full flex-col items-center justify-center rounded-2xl border border-line bg-white px-6 py-10 text-center shadow-[var(--shadow-card)] transition-colors hover:border-[#c3d3e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-ink">
                {card.themeIds.map((t) => themeLabels.get(t)).filter(Boolean).join(" · ")}
              </span>
              <span className="mt-3 text-2xl font-bold text-navy sm:text-3xl">{card.name}</span>
              <span className="mt-4"><LevelBadge level={card.level} /></span>
              <RecallList d={card} />
              <span className="mt-6 text-sm text-muted-ink">Wat weet je ervan? Tik of druk op spatie om om te draaien</span>
            </button>
          ) : (
            <article className="mt-4 overflow-hidden rounded-2xl border border-sky-strong bg-white shadow-[var(--shadow-card)]">
              <SheetHeader title={card.name} subtitle={<LevelLine level={card.level} />} className="border-b border-sky-strong">
                <Button type="button" variant="ghost" size="sm" onClick={() => setFlipped(false)} className="shrink-0 text-muted-ink">
                  <RotateCcw aria-hidden="true" /> <span className="max-sm:sr-only">Voorkant</span>
                </Button>
              </SheetHeader>
              <div className="p-3 sm:p-4">
                <DisorderBody d={card} themeLabels={themeLabels} idPrefix={`fc-${card.slug}`} />
              </div>
            </article>
          )}

          <div className={cn("mt-4 flex flex-wrap items-center justify-between gap-2", flipped && "sticky bottom-3 z-10 rounded-xl border border-line bg-white/95 p-2 shadow-[var(--shadow-lift)] backdrop-blur")}>
            <Button type="button" variant="ghost" disabled={i === 0} onClick={() => go(Math.max(i - 1, 0))}>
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
        <p className="rounded-xl border border-line bg-white p-6 text-sm text-muted-ink">Geen ziektebeelden met deze keuze.</p>
      )}
    </div>
  );
}

/** How each question type is labelled above the vignette. */
const CASE_LABELS: Record<ExamCase["type"], string> = {
  diagnose: "Diagnose",
  diagnostiek: "Diagnostiek",
  beleid: "Beleid",
  pathofysiologie: "Pathofysiologie",
  complicatie: "Complicaties",
};

type CaseItem = { key: string; d: Disorder; c: ExamCase };
type CaseResult = { key: string; correct: boolean };
const LETTERS = ["A", "B", "C", "D", "E", "F"];

/** A case round, kept in localStorage per course so a student can leave and continue later. */
type SavedCases = {
  v: 1; theme: string; level: string; kind: string;
  deck: string[]; i: number; results: CaseResult[]; picked: number | null; checked: boolean;
};

function loadCases(key: string): SavedCases | null {
  try {
    const r = JSON.parse(localStorage.getItem(key) ?? "null") as SavedCases | null;
    return r && r.v === 1 && Array.isArray(r.deck) && r.deck.length && Array.isArray(r.results) ? r : null;
  } catch {
    return null;
  }
}
function saveCases(key: string, r: SavedCases) {
  try {
    localStorage.setItem(key, JSON.stringify(r));
  } catch {
    // Private mode or full storage: the round simply is not remembered.
  }
}

/** Exam-style questions as in the proeftentamen: a short case, one question, four options, then why. */
function Cases({ themes, all, roundKey, onBack }: { themes: DisorderTheme[]; all: Disorder[]; roundKey: string; onBack: () => void }) {
  const { levels, one, many } = useScheme();
  // Continue the saved round when all its cases still exist; otherwise start fresh.
  const [initial] = useState(() => {
    const r = loadCases(roundKey);
    if (!r) return null;
    const byKey = new Map(all.flatMap((d) => d.cases.map((c, k): [string, CaseItem] => [`${d.id}:${k}`, { key: `${d.id}:${k}`, d, c }])));
    const deck = r.deck.map((k) => byKey.get(k));
    if (deck.some((x) => !x)) return null;
    return { ...r, deck: deck as CaseItem[] };
  });
  const [theme, setTheme] = useState<string>(initial?.theme ?? "all");
  const [level, setLevel] = useState<string>(initial?.level ?? "all");
  const [kind, setKind] = useState<string>(initial?.kind ?? "all");
  const themeLabels = useMemo(() => new Map(themes.map((t) => [t.id, t.label])), [themes]);
  const pool = useMemo(() => {
    const base = theme === "all" ? all : (themes.find((t) => t.id === theme)?.disorders ?? []);
    return base
      .filter((d) => level === "all" || String(d.level) === level)
      .flatMap((d) => d.cases.map((c, k): CaseItem => ({ key: `${d.id}:${k}`, d, c })))
      .filter((it) => kind === "all" || (kind === "diagnose" ? it.c.type === "diagnose" : it.c.type !== "diagnose"));
  }, [all, themes, theme, level, kind]);
  const [deck, setDeck] = useState<CaseItem[]>(() => initial?.deck ?? shuffle(pool));
  const [i, setI] = useState(initial ? Math.min(initial.i, initial.deck.length) : 0);
  const [picked, setPicked] = useState<number | null>(initial?.picked ?? null);
  const [checked, setChecked] = useState(initial?.checked ?? false);
  const [results, setResults] = useState<CaseResult[]>(initial?.results ?? []);
  useEffect(() => {
    saveCases(roundKey, { v: 1, theme, level, kind, deck: deck.map((x) => x.key), i, results, picked, checked });
  }, [roundKey, theme, level, kind, deck, i, results, picked, checked]);
  const topRef = useRef<HTMLDivElement>(null);

  const poolRef = useRef(pool);
  useEffect(() => {
    if (poolRef.current !== pool) {
      poolRef.current = pool;
      setDeck(shuffle(pool));
      setI(0);
      setPicked(null);
      setChecked(false);
      setResults([]);
    }
  }, [pool]);

  const item = deck[i] ?? null;
  const restart = (items: CaseItem[] = pool) => {
    setDeck(shuffle(items));
    setI(0);
    setPicked(null);
    setChecked(false);
    setResults([]);
  };
  const check = () => {
    if (!item || picked === null) return;
    setChecked(true);
    setResults((r) => [...r, { key: item.key, correct: picked === item.c.answer }]);
  };
  const next = () => {
    setPicked(null);
    setChecked(false);
    setI((n) => n + 1);
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const done = i >= deck.length;
  const score = results.filter((r) => r.correct).length;
  const wrong = deck.filter((it) => results.some((r) => r.key === it.key && !r.correct));
  const selectCls = "h-9 rounded-lg border border-input bg-white px-3 text-sm text-navy";
  const right = item ? item.c.options[item.c.answer] : "";
  const correct = item !== null && picked === item.c.answer;

  return (
    <div ref={topRef} className="scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="text-navy">
          <ArrowLeft aria-hidden="true" /> Andere modus
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-navy">
            {one.charAt(0).toUpperCase() + one.slice(1)}
            <select value={theme} onChange={(e) => setTheme(e.target.value)} className={cn(selectCls, "max-w-[13rem]")}>
              <option value="all">Alle {many}</option>
              {themes.map((t) => (
                <option key={t.id} value={t.id}>{t.title ? `${t.label}: ${t.title}` : t.label}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-navy">
            Niveau
            <select value={level} onChange={(e) => setLevel(e.target.value)} className={selectCls}>
              <option value="all">Alle</option>
              {levelKeys(levels).map((l) => (
                <option key={l} value={l}>{levels[l]!.short}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-navy">
            Vragen
            <select value={kind} onChange={(e) => setKind(e.target.value)} className={selectCls}>
              <option value="all">Alle</option>
              <option value="diagnose">Diagnose stellen</option>
              <option value="verdieping">Diagnostiek, beleid en meer</option>
            </select>
          </label>
        </div>
      </div>

      {done && deck.length ? (
        <section className="rounded-xl border border-line bg-white p-8 text-center shadow-[var(--shadow-card)]">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success-ink">
            <Check className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-navy">Ronde klaar</h2>
          <p className="mt-1 text-sm text-muted-ink">
            Je had {score} van de {deck.length} vragen goed.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {wrong.length ? (
              <Button type="button" onClick={() => restart(wrong)} className="font-semibold">
                <RotateCcw aria-hidden="true" /> Oefen de {wrong.length} foute opnieuw
              </Button>
            ) : null}
            <Button type="button" variant={wrong.length ? "outline" : "default"} onClick={() => restart()} className="font-semibold">
              <Shuffle aria-hidden="true" /> Opnieuw, alles
            </Button>
          </div>
        </section>
      ) : item ? (
        <>
          <div className="mb-3 flex items-center justify-between gap-3 text-sm text-muted-ink">
            <span className="tabular-nums">Vraag {i + 1} van {deck.length}</span>
            <span className="tabular-nums">{score} goed</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-sky" aria-hidden="true">
            <div className="h-full rounded-full bg-success transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(i / deck.length) * 100}%` }} />
          </div>

          <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
            <article className="rounded-2xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
              <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-blue">
                Casus
                <span className="rounded-full bg-sky px-2 py-0.5 normal-case tracking-normal">{CASE_LABELS[item.c.type]}</span>
              </p>
              <MarkupText source={item.c.vignette} idPrefix={`cv-${item.d.slug}`} className="mt-2" />
              <p className="mt-5 font-semibold text-navy">{item.c.question}</p>
            </article>

            <div>
              <fieldset disabled={checked} className="space-y-2">
                <legend className="sr-only">{item.c.question}</legend>
                {item.c.options.map((o, k) => {
                  const isPicked = picked === k;
                  const isRight = checked && k === item.c.answer;
                  const isWrongPick = checked && isPicked && k !== item.c.answer;
                  return (
                    <label
                      key={k}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-lg border bg-white px-4 py-3 text-[0.95rem] text-navy transition-colors",
                        !checked && (isPicked ? "border-blue bg-sky" : "border-line hover:border-[#c3d3e6]"),
                        isRight && "border-success bg-success-soft",
                        isWrongPick && "border-[#e3a3a3] bg-[#fdf1f1]",
                        checked && !isRight && !isWrongPick && "border-line opacity-70",
                        checked && "cursor-default",
                      )}
                    >
                      <input
                        type="radio"
                        name={`casus-${item.key}`}
                        value={k}
                        checked={isPicked}
                        onChange={() => setPicked(k)}
                        className="mt-1 size-4 shrink-0 accent-[var(--color-blue)]"
                      />
                      <span className="w-4 shrink-0 font-semibold text-muted-ink">{LETTERS[k]}</span>
                      <span className="flex-1">{o}</span>
                      {isRight ? <CircleCheck className="size-5 shrink-0 text-success" aria-label="Juist antwoord" /> : null}
                      {isWrongPick ? <CircleX className="size-5 shrink-0 text-[#c24b4b]" aria-label="Jouw antwoord, onjuist" /> : null}
                    </label>
                  );
                })}
              </fieldset>

              {!checked ? (
                <Button type="button" onClick={check} disabled={picked === null} className="mt-4 w-full font-semibold">
                  Controleer
                </Button>
              ) : null}
            </div>
          </div>

          {checked ? (
            <section
              aria-live="polite"
              className={cn(
                "mt-5 rounded-2xl border p-5 shadow-[var(--shadow-card)] sm:p-7",
                correct ? "border-success/30 bg-success-soft/40" : "border-[#e8c48a] bg-[#fffaf1]",
              )}
            >
              <p className="flex items-start gap-2 font-semibold text-navy">
                {correct ? (
                  <><CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" /> Goed: {LETTERS[item.c.answer]}. {right}</>
                ) : (
                  <><CircleX className="mt-0.5 size-5 shrink-0 text-[#c24b4b]" aria-hidden="true" /> Het juiste antwoord is {LETTERS[item.c.answer]}. {right}</>
                )}
              </p>
              <MarkupText source={item.c.explanation} idPrefix={`ce-${item.key}`} className="mt-3" />
              <details className="mt-4 rounded-lg border border-line bg-white">
                <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-blue">Lees de volledige uitleg over {item.d.name}</summary>
                <div className="border-t border-line px-4 pb-5 pt-4">
                  <DisorderBody d={item.d} themeLabels={themeLabels} idPrefix={`cd-${item.d.slug}`} />
                </div>
              </details>
              <div className="mt-5 flex justify-end">
                <Button type="button" onClick={next} className="font-semibold">
                  {i + 1 < deck.length ? "Volgende vraag" : "Bekijk resultaat"} <ArrowRight aria-hidden="true" />
                </Button>
              </div>
            </section>
          ) : null}
        </>
      ) : (
        <p className="rounded-xl border border-line bg-white p-6 text-sm text-muted-ink">Nog geen vragen met deze keuze.</p>
      )}
    </div>
  );
}
