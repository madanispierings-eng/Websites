import type { Side } from "../../types";

export interface Views {
  /** Aanwijzen op naam. */
  wijs: string;
  /** Gemarkeerd bot benoemen (typen). */
  noem: string;
  /** Gemarkeerd bot, meerkeuze. */
  kies: string;
  /** Terugvinden: van dit beeld naar een ander aanzicht. */
  van: string;
  naar: string;
}
const v = (wijs: string, noem: string, kies: string, van: string, naar: string): Views => ({ wijs, noem, kies, van, naar });

/** Beelden van één ledemaat: de zijde staat bij het beeld en is geen vraag. */
export const isSingleLimb = (mediaId: string) => /^(arm|hand|pols|voet|knie|oogkas)\./.test(mediaId);

/** Beste aanzichten per bot, gekozen op zichtbaar oppervlak en context. Gehoorbeentjes hebben geen beeld. */
export function viewsFor(base: string, side: Side): Views | null {
  const s = side ?? "L";
  const zij = s === "L" ? "links" : "rechts";
  const [group, second] = base.split(".");
  const at = (prefix: string) => `${prefix}.${s}`;
  switch (base) {
    case "malleus": case "incus": case "stapes": return null;
    case "frontale": return v("schedel.voor", "schedel.links", "schedel.rechts", "schedel.voor", "schedel.rechts");
    case "occipitale": return v("schedel.achter", "schedel.onder", "schedel.links", "schedel.links", "schedel.onder");
    case "sphenoidale": return v("schedel.onder", "aangezicht.diep", "schedel.links", "aangezicht.diep", "schedel.links");
    case "ethmoidale": return v("aangezicht.diep", "oogkas.L", "schedel.helft.L", "aangezicht.diep", "schedel.helft.L");
    case "parietale": return v("schedel.achter", `schedel.${zij}`, "schedel.voor", "schedel.achter", `schedel.${zij}`);
    case "temporale": return v("schedel.onder", `schedel.${zij}`, "schedel.voor", `schedel.${zij}`, at("schedel.helft"));
    case "mandibula": return v("schedel.voor", "schedel.links", "schedel.achter", "schedel.voor", "schedel.rechts");
    case "vomer": return v("neus.voor", "schedel.helft.L", "neus.onder", "neus.voor", "schedel.helft.R");
    case "maxilla": return v("schedel.voor", "schedel.onder", `schedel.${zij}`, "schedel.voor", "neus.onder");
    case "os.zygomaticum": return v("schedel.voor", `schedel.${zij}`, "schedel.onder", "schedel.voor", `schedel.${zij}`);
    case "os.nasale": return v("schedel.voor", "neus.voor", `schedel.${zij}`, "neus.voor", `schedel.${zij}`);
    case "os.lacrimale": return v("neus.voor", "aangezicht.diep", at("oogkas"), "neus.voor", at("oogkas"));
    case "os.palatinum": return v("neus.onder", "schedel.onder", "aangezicht.diep", "schedel.onder", "aangezicht.diep");
    case "concha.nasalis.inferior": return v("neus.voor", "aangezicht.diep", "neus.voor", "neus.voor", at("schedel.helft"));
    case "hyoid": return v("tongbeen.hals", "tongbeen.links", "tongbeen.schuin", "tongbeen.links", "tongbeen.hals");
    // Het bijschrift van de overige halsbeelden noemt C1, daarom hier alleen beelden zonder die tekst.
    case "C1": return v("hals.achter", "tongbeen.hals", "tongbeen.schuin", "tongbeen.links", "hals.achter");
    case "C7": return v("hals.links", "hals.achter", "tongbeen.hals", "hals.links", "hals.achter");
    case "sacrum": return v("bekken.voor", "lenden.links", "bekken.achter", "bekken.voor", "lenden.links");
    case "coccyx": return v("lenden.achter", "bekken.achter", "bekken.voor", "bekken.achter", "lenden.links");
    case "sternum": return v("borstkas.voor", "borstkas.links", "schouders.voor", "borstkas.voor", "borstkas.rechts");
    case "scapula": return v("schouders.achter", "schouders.voor", at("arm.achter"), "schouders.achter", "schouders.voor");
    case "clavicula": return v("schouders.voor", "schouders.achter", at("arm.voor"), "schouders.voor", "schouders.achter");
    case "humerus": return v("schouders.voor", "schouders.achter", at("arm.voor"), "schouders.voor", "schouders.achter");
    case "radius": case "ulna": return v("skelet.voor", at("arm.voor"), "skelet.voor", at("arm.voor"), "skelet.achter");
    case "coxae": return v("bekken.voor", "bekken.achter", "bekken.boven", "bekken.voor", "bekken.boven");
    case "femur": return v("benen.voor", "benen.achter", at("knie.zij"), "benen.voor", "benen.achter");
    case "patella": return v("knieen.voor", "benen.voor", at("knie.zij"), "knieen.voor", at("knie.zij"));
    case "tibia": case "fibula": return v("knieen.voor", "benen.achter", "benen.voor", "benen.voor", "benen.achter");
    case "os.pisiforme": return v(at("pols.palm"), at("hand.palm"), at("pols.palm"), at("pols.rug"), at("pols.palm"));
    case "talus": return v(at("voet.boven"), at("voet.binnen"), at("voet.buiten"), at("voet.boven"), at("voet.binnen"));
    case "calcaneus": return v(at("voet.binnen"), at("voet.onder"), at("voet.buiten"), at("voet.buiten"), at("voet.onder"));
    case "os.naviculare": return v(at("voet.boven"), at("voet.binnen"), at("voet.boven"), at("voet.boven"), at("voet.binnen"));
    case "os.cuboideum": return v(at("voet.boven"), at("voet.buiten"), at("voet.onder"), at("voet.boven"), at("voet.buiten"));
  }
  if (/^C\d/.test(base)) return v("hals.achter", "hals.links", "hals.achter", "hals.links", "hals.achter");
  // Het bijschrift bij de losse borstwervels begint bij C7; daarna zijn ze te tellen.
  if (/^T\d/.test(base)) return v("borstwervels.rechts", "kolom.links", "kolom.achter", "borstwervels.rechts", "kolom.achter");
  if (/^L\d/.test(base)) return v("lenden.links", "lenden.achter", "kolom.voor", "lenden.links", "lenden.achter");
  if (group === "rib") return v("borstkas.voor", "borstkas.achter", `borstkas.${zij}`, "borstkas.voor", `borstkas.${zij}`);
  if (group === "hand") return second === "meta" || Number(second) % 2
    ? v(at("hand.palm"), at("hand.rug"), at("hand.palm"), at("hand.palm"), at("hand.rug"))
    : v(at("hand.rug"), at("hand.palm"), at("hand.rug"), at("hand.rug"), at("hand.palm"));
  if (group === "voet" || base.startsWith("os.cuneiforme")) return v(at("voet.boven"), at("voet.onder"), at("voet.boven"), at("voet.onder"), at("voet.boven"));
  return v(at("pols.palm"), at("pols.rug"), at("pols.palm"), at("pols.palm"), at("pols.rug")); // handwortel
}

type Kant = "links" | "rechts";
/** Oriëntatie van het doelbeeld: wat zoekt de speler op en aan welke kant van het beeld ligt dat? */
export const ORIENT: Record<string, { vraag: string; kant: Kant }> = (() => {
  const persoon = "Waar in het tweede beeld ligt de linkerkant van de persoon?";
  const voorkant = "Naar welke kant wijst de voorkant van de persoon in het tweede beeld?";
  const out: Record<string, { vraag: string; kant: Kant }> = {};
  const add = (vraag: string, links: string[], rechts: string[]) => {
    for (const id of links) out[id] = { vraag, kant: "links" };
    for (const id of rechts) out[id] = { vraag, kant: "rechts" };
  };
  add(persoon, ["skelet.achter", "hals.achter", "kolom.achter", "lenden.achter", "schouders.achter", "benen.achter", "bekken.boven"], ["schedel.onder", "aangezicht.diep", "neus.onder", "tongbeen.hals", "schouders.voor"]);
  add(voorkant, ["schedel.links", "schedel.helft.R", "lenden.links", "borstkas.links", "knie.zij.L"], ["schedel.rechts", "schedel.helft.L", "borstkas.rechts", "knie.zij.R"]);
  add("Aan welke kant van het tweede beeld ligt de neusopening?", ["oogkas.L"], ["oogkas.R"]);
  add("Aan welke kant van het tweede beeld ligt de duim?", ["hand.palm.R", "hand.rug.L", "pols.palm.R", "pols.rug.L"], ["hand.palm.L", "hand.rug.R", "pols.palm.L", "pols.rug.R"]);
  add("Aan welke kant van het tweede beeld ligt de grote teen?", ["voet.boven.R", "voet.onder.L"], ["voet.boven.L", "voet.onder.R"]);
  add("Naar welke kant wijzen de tenen in het tweede beeld?", ["voet.binnen.R", "voet.buiten.L"], ["voet.binnen.L", "voet.buiten.R"]);
  return out;
})();
