// Inhoudsrapport en voortgangsmatrix van MijnMedivo City. Gebruik: npm run stad:rapport [-- --schrijf]
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../..", import.meta.url));
const vite = await createServer({ root, configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false }, resolve: { alias: { "@": `${root}src` } } });
try {
  const load = (p) => vite.ssrLoadModule(`/src/lib/city/${p}`);
  const { buildings, districtTitle, validateCatalog } = await load("catalog.ts");
  const { loadPacks } = await load("packs/index.ts");
  const { contentReport } = await load("content.ts");
  const { routes, routeMedia } = await load("routes-data/index.ts");
  const { validateRoute } = await load("routes.ts");
  const { fixtures } = await load("fixtures/index.ts");
  const packs = await loadPacks();
  const report = new Map(contentReport(packs).map((r) => [r.buildingId, r]));
  const pack = new Map(packs.map((p) => [p.buildingId, p]));
  const media = new Map([...routeMedia, ...packs.flatMap((p) => p.media)].map((m) => [m.id, m]));
  const shown = new Set(fixtures.map((f) => f.question.modeId));
  const problems = [...validateCatalog(), ...[...report.values()].flatMap((r) => r.invalid.map((e) => `${r.buildingId}: ${e}`)), ...routes.flatMap((r) => validateRoute(r, media).map((e) => `${r.routeId}: ${e}`))];

  const lines = [
    "# Voortgangsmatrix MijnMedivo City", "",
    "Gemaakt met `npm run stad:rapport -- --schrijf`. Alle inhoud is concept: er heeft nog geen medische beoordeling plaatsgevonden.", "",
    "Vorm 1 en vorm 2: `gespeeld` betekent dat het pakket opdrachten in die vorm heeft, `vorm klaar` dat alleen de spelvorm zelf werkt (proefopdracht in het spelvormenlab).", "",
    "| Gebouw | Wijk | Vorm 1 | Vorm 2 | Doelen | Toetsbaar | Varianten per doel | Bronnen | Beoordeeld | Routes |", "|---|---|---|---|---:|---:|---:|---:|---:|---|",
    ...buildings.map((b) => {
      const r = report.get(b.id), p = pack.get(b.id);
      const mode = (m) => `${m} ${r?.modesUsed.includes(m) ? "gespeeld" : shown.has(m) ? "vorm klaar" : "ontbreekt"}`;
      const own = routes.filter((x) => x.requiredBuildings.includes(b.id)).map((x) => `${x.title}${x.testOnly ? " (teststad)" : ""}`);
      return `| ${b.title} (${b.id}) | ${districtTitle(b.districtId)} | ${mode(b.modes[0])} | ${mode(b.modes[1])} | ${r?.available ?? 0}/${b.coreTargets} | ${r?.examCovered ?? 0} | ${r ? (p.questions.length / p.targets.length).toFixed(1).replace(".", ",") : "0"} | ${p?.sources.length ?? 0} | ${r?.reviewed ?? 0} | ${b.id === "skelet" ? "alle kennismakingen" : own.join(", ") || "geen"} |`;
    }),
    "", "## Beelden", "", ...[...new Map([...media.values()].map((m) => [m.attribution, m])).values()].map((m) => `- ${m.attribution} ${m.source}`), `- ${media.size} aanzichten, waarvan ${[...media.values()].filter((m) => m.reviewedAt).length} beoordeeld.`,
    "", "## Openstaand per uitgewerkt gebouw", "",
    ...[...report.values()].map((r) => `- **${r.title}**: ${r.required - r.available} doelen nog te schrijven${r.singleVariant.length ? `, ${r.singleVariant.length} doelen met één variant` : ""}${r.emptyRegions.length ? `, leeg gebied: ${r.emptyRegions.join(", ")}` : ""}, ${r.published} gepubliceerd.`),
    "", problems.length ? `## Fouten\n\n${problems.map((p) => `- ${p}`).join("\n")}` : "Technische controle: geen fouten in sleutels, beelden, bronnen of routes.", "",
  ];
  if (process.argv.includes("--schrijf")) { writeFileSync(`${root}docs/stad-voortgang.md`, lines.join("\n")); console.log("docs/stad-voortgang.md bijgewerkt"); } else console.log(lines.join("\n"));
  if (problems.length) process.exitCode = 1;
} finally { await vite.close(); }
