import organenBeelden from "../data/media/organen.json";
import { BODYPARTS_SOURCE, unpackMedia, type PackedMedia } from "../media";
import type { ContentPack, LearningTarget, Question } from "../types";
import { BEELD_ORGANEN, type BeeldOrgaan } from "./organen/beeld";
import { kies, maakVraag, maakWijs, typ, typZijde } from "./organen/bouw";
import { naamOpBeeld } from "./organen/namen";
import { REGIOS, type Buikregio } from "./organen/regio";
import { TEKST_DOELEN, tekstVragen } from "./organen/tekst";

const media = unpackMedia(organenBeelden as unknown as PackedMedia[]);
const wijs = maakWijs(media, naamOpBeeld);
const vraag = maakVraag("organen", "openstax-ap2");
const VERGELIJK = "Er is nog geen gecontroleerde doorsnede. Je vergelijkt daarom twee aanzichten van hetzelfde model.";
const EEN_BEELD = "Er is nog geen gecontroleerde doorsnede of tweede aanzicht. Je werkt daarom met één overzichtsbeeld.";

const NOEM_FOUT = "Kijk naar de vorm en naar de organen eromheen.";

/** Kijkrichting vaststellen voordat er iets wordt aangewezen. */
const orienteer = (mediaId: string) =>
  mediaId === "buik.links"
    ? kies("orientatie", "Eerst oriënteren. Je kijkt vanaf de linkerkant. Waar wijst de voorkant van de persoon heen?", "Naar links in beeld", [["Naar rechts in beeld", "Rechts in beeld ligt de wervelkolom, dus de achterkant."], ["Naar de kijker toe", "Naar jou toe ligt de linkerkant van de persoon."]])
    : mediaId === "buik.achter"
      ? kies("orientatie", "Eerst oriënteren. Je kijkt van achteren. Waar ligt de linkerkant van de persoon?", "Links in beeld", [["Rechts in beeld", "Dat geldt voor een vooraanzicht."], ["Bovenaan in beeld", "Bovenaan ligt de hals."]])
      : kies("orientatie", "Eerst oriënteren. Je kijkt van voren. Waar ligt de linkerkant van de persoon?", "Rechts in beeld", [["Links in beeld", "Links in beeld ligt de rechterkant van de persoon."], ["Bovenaan in beeld", "Bovenaan ligt de kant van het hoofd."]]);

function beeldVragen(o: BeeldOrgaan): Question[] {
  const id = `organen.${o.id}`;
  const naam = `[[${o.nl}|${o.la}]]`;
  const beperkt = o.beperking ? { limitation: o.beperking } : {};
  const out = [
    vraag(id, 1, "01", o.zoekZijde ? "Zoek de structuur aan de gevraagde zijde van de persoon." : "Zoek de structuur op het beeld.",
      [wijs("aanwijzen", `Wijs aan: ${naam}${o.zoekZijde ? `, ${o.zoekZijde}kant van de persoon` : ""}.`, o.zoek[0], [o.zoek[1]])], o.uitleg, { difficulty: 1, ...beperkt }),
    vraag(id, 2, "01", o.omschrijving, [typ("naam", "Typ de naam van deze structuur.", o.goed, "Let op de ligging en de functie in de omschrijving.")], o.uitleg),
  ];
  if (o.noem) out.push(vraag(id, 3, "01", "Bekijk de markering op het beeld.", [
    o.noemZijde ? typZijde("naam", "Typ de naam van de gemarkeerde structuur. De zijde volgt in de volgende stap.", o.goed, NOEM_FOUT, o.noemZijde) : typ("naam", "Typ de naam van de gemarkeerde structuur.", o.goed, NOEM_FOUT),
    ...(o.noemZijde ? [kies("zijde", "Aan welke kant van de persoon ligt de markering?", o.noemZijde === "links" ? "Links" : "Rechts", [[o.noemZijde === "links" ? "Rechts" : "Links", "Let op de kijkrichting bij het beeld."]])] : []),
  ], o.uitleg, { mediaId: o.noem[0], highlight: [o.noem[1]], ...beperkt }));
  const [beeld, vlak] = o.ander ?? o.zoek;
  out.push(vraag(id, 4, "05", o.ander ? "Vergelijk twee beelden. De gemarkeerde structuur staat ook op het tweede beeld." : `Zoek de structuur die hierbij past. ${o.omschrijving}`, [
    orienteer(beeld),
    wijs("aanwijzen", o.ander ? "Wijs dezelfde structuur aan op het tweede beeld." : "Wijs deze structuur aan.", beeld, [vlak]),
    kies("duiding", o.duid.vraag, o.duid.goed, o.duid.fouten),
  ], o.uitleg, { ...(o.ander ? { mediaId: o.zoek[0], highlight: [o.zoek[1]] } : {}), difficulty: 3, limitation: [o.ander ? VERGELIJK : EEN_BEELD, o.beperking].filter(Boolean).join(" ") }));
  return out;
}

const REGIO_FOUT = "Kijk eerst naar de rij en daarna of het gebied in het midden of opzij ligt.";
const namenVan = (r: Buikregio) => [...new Set([...r.goed, r.la])];
const regioId = (r: Buikregio) => `organen.${r.vlak.replace(/\./g, "-").toLowerCase()}`;
function regioVragen(r: Buikregio): Question[] {
  const id = regioId(r);
  const zijde = r.side && kies("zijde", "Aan welke kant van de persoon ligt dit gebied?", r.side === "L" ? "Links" : "Rechts", [[r.side === "L" ? "Rechts" : "Links", "Gebruik de kant van de persoon, niet de kant van het beeld."]]);
  const naam = r.side ? typZijde("naam", "Typ de naam van dit buikgebied. De zijde volgt in de volgende stap.", namenVan(r), REGIO_FOUT, r.side === "L" ? "links" : "rechts") : typ("naam", "Typ de naam van dit buikgebied.", namenVan(r), REGIO_FOUT);
  return [
    vraag(id, 1, "01", "De buik is verdeeld in negen gebieden.", [wijs("aanwijzen", `Wijs aan: [[${r.nl}|${r.la}]].`, "buik.huid", [r.vlak])], r.uitleg, { difficulty: 1 }),
    vraag(id, 2, "01", "Eén van de negen buikgebieden is gemarkeerd.", [naam, ...(zijde ? [zijde] : [])], r.uitleg, { mediaId: "buik.huid", highlight: [r.vlak] }),
    vraag(id, 3, "05", r.beeld ? "Vergelijk het gemarkeerde orgaan met de buikhuid." : "Vertaal de ligging van een orgaan naar de buikhuid.", [
      orienteer("buik.huid"),
      wijs("aanwijzen", `Wijs het buikgebied aan waarachter ${r.orgaan} meestal ligt.`, "buik.huid", [r.vlak]),
    ], r.uitleg, { ...(r.beeld ? { mediaId: r.beeld[0], highlight: [r.beeld[1]] } : {}), limitation: "Er is nog geen gecontroleerde doorsnede. Je vergelijkt daarom een orgaanbeeld met de buikhuid. De ligging verschilt per persoon." }),
    vraag(id, 4, "01", `${r.plek}. Een kenmerkende structuur hier is ${r.orgaan}.`, [naam, ...(zijde ? [zijde] : [])], r.uitleg),
  ];
}

const basis = { buildingId: "organen", core: true, reviewStatus: "draft" as const };
const targets: LearningTarget[] = [
  ...BEELD_ORGANEN.map((o): LearningTarget => ({ ...basis, id: `organen.${o.id}`, regionId: `organen.${o.gebied}`, part: o.part, partTitle: o.partTitle, tags: o.tags, side: null, nameNl: o.nl, nameLa: o.la, aliases: o.goed, sourceIds: ["bodyparts3d", "openstax-ap2"] })),
  ...TEKST_DOELEN.map((d): LearningTarget => ({ ...basis, id: `organen.${d.id}`, regionId: `organen.${d.gebied}`, part: d.part, partTitle: d.partTitle, tags: d.tags, side: null, nameNl: d.nl, nameLa: d.la, aliases: d.goed, sourceIds: ["openstax-ap2"] })),
  ...REGIOS.map((r): LearningTarget => ({ ...basis, id: regioId(r), regionId: "organen.6", part: "buikgebieden", partTitle: "Buikgebieden", tags: ["buik", "buikgebieden"], side: r.side, nameNl: r.nl, nameLa: r.la, aliases: r.goed, sourceIds: ["bodyparts3d", "openstax-ap2"] })),
];

export const pack: ContentPack = {
  buildingId: "organen",
  edition: "2027-01-concept",
  targets,
  questions: [...BEELD_ORGANEN.flatMap(beeldVragen), ...tekstVragen(wijs), ...REGIOS.flatMap(regioVragen)],
  media,
  sources: [
    BODYPARTS_SOURCE,
    { id: "openstax-ap2", title: "OpenStax, Anatomy and Physiology 2e", edition: "2e", url: "https://openstax.org/details/books/anatomy-and-physiology-2e", license: "CC BY 4.0" },
  ],
};
