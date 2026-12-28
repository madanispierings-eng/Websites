import { describe, expect, it } from "vitest";
import skeleton from "@/lib/city/data/skelet-206.json";
import { buildContentIndex, examReadiness, regionTotals, validatePack } from "@/lib/city/content";
import { evaluate, normalizeText } from "@/lib/city/evaluate";
import { regionSize } from "@/lib/city/media";
import { fillLanguage, pack, withLanguage } from "@/lib/city/packs/skelet";
import { ORIENT } from "@/lib/city/packs/skelet/views";
import { pickExamQuestions, targetsInFilter } from "@/lib/city/selection";
import type { Question, Side, StepResponse, TaskResponse, TaskStep } from "@/lib/city/types";

const content = buildContentIndex([pack], "preview");
const media = new Map(pack.media.map((m) => [m.id, m]));
const of = (id: string) => pack.questions.filter((q) => q.targetId === id);
const count = (scopes: string[], side: Side = null) => targetsInFilter(content, { buildingIds: ["skelet"], scopes, side }).length;

const good = (s: TaskStep, i = 0): StepResponse => {
  if (s.kind === "choice") return { kind: "choice", optionId: s.accepted[0] };
  if (s.kind === "hotspot") return { kind: "hotspot", regionId: s.accepted[0] };
  if (s.kind === "text") return { kind: "text", text: s.accepted[i] };
  throw new Error(s.kind);
};
const wrong = (s: TaskStep): StepResponse[] => {
  if (s.kind === "choice") return s.options.filter((o) => !s.accepted.includes(o.id)).map((o) => ({ kind: "choice", optionId: o.id }));
  if (s.kind === "hotspot") return media.get(s.mediaId)!.regions.filter((r) => !s.accepted.includes(r.id)).map((r) => ({ kind: "hotspot", regionId: r.id }));
  return [{ kind: "text", text: "geen idee" }];
};
const answers = (q: Question): TaskResponse => Object.fromEntries(q.steps.map((s) => [s.id, good(s)]));

describe("skeletpakket", () => {
  it("heeft exact de 206 botten, in de juiste gebieden", () => {
    expect(validatePack(pack)).toEqual([]);
    expect(pack.targets.map((t) => t.id)).toEqual(skeleton.bones.map((b) => b.id));
    expect(regionTotals(content, "skelet").map((r) => [r.total, r.minimum])).toEqual([[29, 24], [26, 21], [25, 20], [64, 52], [2, 2], [60, 48]]);
    expect(pack.targets.every((t, i) => t.part === skeleton.bones[i].part && t.side === skeleton.bones[i].side)).toBe(true);
    expect(examReadiness(content, "skelet").ready).toBe(true);
  });

  it("bedient de filters", () => {
    expect(count(["skelet.6"], "L")).toBe(30);
    expect(count(["part:skelet:voet"], "R")).toBe(26);
    expect(count(["part:skelet:hand"], "R")).toBe(27);
    expect(count(["tag:enkel"], "L")).toBe(7);
    expect(count(["tag:pols"], "L")).toBe(8);
    expect(count(["tag:knie"], "L")).toBe(3);
    expect(count(["tag:been"])).toBe(60);
    expect(count(["tag:onderste-extremiteit"])).toBe(60);
    expect(count(["tag:bovenste-extremiteit"])).toBe(64);
    expect(count(["tag:been-met-bekkengordel"])).toBe(62);
    expect(count(["tag:axiaal"])).toBe(80);
    expect(count(["tag:appendiculair"])).toBe(126);
  });

  it("geeft elk bot genoeg varianten", () => {
    for (const t of pack.targets) {
      const qs = of(t.id);
      const ossicle = t.part === "gehoorbeentjes";
      expect(qs.length, t.id).toBe(ossicle ? 2 : 5);
      expect(qs.some((q) => q.textOnly && q.examReady), t.id).toBe(true);
      expect(qs.some((q) => q.examReady && q.steps.some((s) => s.kind !== "choice")), t.id).toBe(true);
      if (ossicle) for (const q of qs) expect(q.limitation).toBe("Nog geen gecontroleerd beeld beschikbaar");
      else expect(new Set(qs.map((q) => q.modeId))).toEqual(new Set(["01", "05"]));
    }
    for (const textOnly of [false, true]) expect(new Set(pickExamQuestions(content, "skelet", 7, textOnly).map((q) => q.targetId)).size).toBe(206);
  });

  it("keurt elk geaccepteerd antwoord goed en elk ander antwoord per stap fout", () => {
    for (const q of pack.questions) {
      const base = answers(q);
      expect(evaluate(q, base).verdict, q.id).toBe("zelfstandig");
      for (const s of q.steps) {
        if (s.kind === "text") s.accepted.forEach((a, i) => { if (evaluate({ steps: [s] }, { [s.id]: good(s, i) }).verdict !== "zelfstandig") throw new Error(`${q.id}: ${a}`); });
        for (const w of wrong(s)) {
          const result = evaluate(q, { ...base, [s.id]: w });
          if (result.verdict !== "fout" || !result.firstError?.feedback) throw new Error(`${q.id} ${s.id}: ${JSON.stringify(w)}`);
        }
      }
    }
  }, 30_000);

  it("accepteert bij typen nooit de naam van een ander bot", () => {
    for (const q of pack.questions) for (const s of q.steps) {
      if (s.id !== "naam" || s.kind !== "text") continue;
      const t = content.targets.get(q.targetId)!;
      const own = new Set(s.accepted.map(normalizeText));
      for (const o of pack.targets) {
        if (o.regionId !== t.regionId || (o.nameLa === t.nameLa)) continue;
        for (const n of [o.nameNl, o.nameLa]) if (own.has(normalizeText(n))) throw new Error(`${q.id}: ${n}`);
      }
    }
  });

  it("beoordeelt de zijde en schrijfwijzen", () => {
    const q = of("tibia.L").find((x) => x.id.includes("benoemen"))!;
    const verdict = (naam: string, zijde: string) => evaluate(q, { naam: { kind: "text", text: naam }, zijde: { kind: "choice", optionId: zijde } });
    for (const n of ["Tibia", "scheenbeen", "linker tibia", "Linkerscheenbeen", "tibia sinistra"]) expect(verdict(n, "links").verdict, n).toBe("zelfstandig");
    expect(verdict("tibia", "rechts").verdict).toBe("fout");
    expect(verdict("tibia rechts", "links").firstError?.feedback).toContain("de zijde niet");
    expect(verdict("fibula", "links").firstError?.feedback).toContain("kuitbeen");
    const rib = of("rib.3.R").find((x) => x.id.includes("benoemen"))!;
    for (const n of ["3e rib rechts", "derde rib", "rib 3", "costa III", "3"]) expect(evaluate(rib, { naam: { kind: "text", text: n }, zijde: { kind: "choice", optionId: "rechts" } }).verdict, n).toBe("zelfstandig");
    const point = of("tibia.L").find((x) => x.id.includes("aanwijzen"))!;
    expect(evaluate(point, { wijs: { kind: "hotspot", regionId: "tibia.R" } }).firstError?.feedback).toContain("andere zijde");
  });

  it("verraadt de naam niet in stam, opdracht, hint of beeldtekst", () => {
    for (const q of pack.questions) {
      if (q.id.includes("aanwijzen")) continue;
      const t = content.targets.get(q.targetId)!;
      const m = q.mediaId ? media.get(q.mediaId)! : null;
      const shown = ` ${normalizeText([fillLanguage(q.stem), q.id.includes("beschrijving") ? "" : q.hint, m?.title, m?.orientation, m?.altText, ...q.steps.map((s) => fillLanguage(s.prompt))].join(" "))} `;
      for (const n of [t.nameNl, t.nameLa, ...t.aliases]) if (n.length > 1 && !/^(\d|[ivx]+$|eerste|tweede$)/.test(n) && shown.includes(` ${normalizeText(n)} `)) throw new Error(`${q.id}: ${n}`);
    }
  });

  it("gebruikt alleen goed zichtbare vlakken en een echt ander aanzicht", () => {
    for (const q of pack.questions) {
      const used: [string, string][] = [];
      if (q.mediaId) used.push([q.mediaId, q.targetId]);
      for (const s of q.steps) if (s.kind === "hotspot") used.push([s.mediaId, q.targetId]);
      for (const [m, id] of used) {
        const size = regionSize(media.get(m)!, id);
        const min = m.startsWith("pols.rug") && id.startsWith("os.pisiforme") ? 350 : 800;
        if (size.area < min || size.shortest < 18) throw new Error(`${q.id} op ${m}: ${Math.round(size.area)} px, ${Math.round(size.shortest)} px`);
      }
      const point = q.steps.find((s) => s.kind === "hotspot");
      if (q.modeId === "05" && point?.kind === "hotspot") expect(point.mediaId).not.toBe(q.mediaId);
    }
  });

  it("oriënteert volgens de ligging in het beeld zelf", () => {
    const x = (m: string, id: string) => {
      const region = media.get(m)!.regions.find((r) => r.id === id);
      const xs = region?.polygons.flat().map((p) => p[0]);
      return xs && (Math.min(...xs) + Math.max(...xs)) / 2;
    };
    for (const [id, o] of Object.entries(ORIENT)) {
      const s = id.slice(-1);
      // [bot aan de gevraagde kant, bot aan de overkant]
      const pairs: [string, string][] = o.vraag.includes("duim") ? [[`hand.meta.1.${s}`, `hand.meta.5.${s}`]]
        : o.vraag.includes("grote teen") ? [[`voet.meta.1.${s}`, `voet.meta.5.${s}`]]
        : o.vraag.includes("tenen") ? [[`voet.1.distalis.${s}`, `calcaneus.${s}`]]
        : o.vraag.includes("neusopening") ? [[`os.nasale.${s}`, `os.zygomaticum.${s}`]]
        : o.vraag.includes("voorkant") ? [["mandibula", "occipitale"], [`patella.${s}`, `fibula.${s}`], ["sternum", "T5"], ["L5", "coccyx"]]
        : ["parietale", "sphenoidale", "clavicula", "femur", "coxae", "rib.6", "os.palatinum", "os.zygomaticum"].map((b): [string, string] => [`${b}.L`, `${b}.R`]);
      const found = pairs.map(([a, b]) => [x(id, a), x(id, b)]).find(([a, b]) => a !== undefined && b !== undefined);
      if (!found) { expect(id, "geen controlepaar").toMatch(/^(hals|kolom|lenden|tongbeen)\./); continue; }
      expect(found[0]! < found[1]! ? "links" : "rechts", id).toBe(o.kant);
    }
    for (const q of pack.questions) for (const s of q.steps) if (q.modeId === "05" && s.kind === "hotspot") expect(ORIENT[s.mediaId], s.mediaId).toBeDefined();
  });

  it("toont namen in de gekozen taal en laat sleutels ongemoeid", () => {
    expect(["nl", "la", "beide"].map((l) => fillLanguage("Wijs [[het scheenbeen|de tibia]] aan.", l as "nl"))).toEqual(["Wijs het scheenbeen aan.", "Wijs de tibia aan.", "Wijs het scheenbeen (tibia) aan."]);
    expect(fillLanguage("[[atlas|atlas]]")).toBe("atlas");
    for (const q of pack.questions) for (const lang of ["nl", "la", "beide"] as const) {
      const shown = withLanguage(q, lang);
      const read = [shown.stem, shown.explanation, ...shown.steps.flatMap((s) => [s.prompt, ...Object.values(s.errors ?? {}), ...(s.kind === "choice" ? s.options.map((o) => o.label) : [])])].join(" ");
      if (/\[\[|\]\]|[{}<>—]|undefined/.test(read)) throw new Error(`${q.id} ${lang}: ${read}`);
      if (shown.steps.some((s, i) => "accepted" in s && JSON.stringify(s.accepted) !== JSON.stringify((q.steps[i] as typeof s).accepted))) throw new Error(q.id);
    }
  });
});
