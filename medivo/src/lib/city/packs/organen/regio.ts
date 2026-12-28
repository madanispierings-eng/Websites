import type { Side } from "../../types";

/** De negen buikgebieden op het beeld van de buikhuid. */
export interface Buikregio {
  vlak: string; side: Side; nl: string; la: string; goed: string[];
  /** Omschrijving van de plek zonder naam of zijde. */
  plek: string;
  /** Orgaan dat op dit gebied projecteert: opdracht, en als het kan een gemarkeerd vlak op een ander beeld. */
  orgaan: string; beeld?: [beeld: string, vlak: string];
  uitleg: string;
}

const HYPO = ["regio hypochondriaca", "hypochondrium", "hypochonder", "hypochondrium dextrum", "hypochondrium sinistrum", "regio hypochondriaca dextra", "regio hypochondriaca sinistra", "rechter hypochondrium", "linker hypochondrium", "ribbenboogstreek"];
const FLANK = ["regio lumbalis", "regio lateralis", "regio lateralis abdominis", "flank", "latus", "lumbale regio", "regio lumbalis dextra", "regio lumbalis sinistra", "regio lateralis dextra", "regio lateralis sinistra", "rechterflank", "linkerflank", "rechter flank", "linker flank"];
const LIES = ["regio inguinalis", "regio iliaca", "inguen", "fossa iliaca", "lies", "liesstreek", "regio inguinalis dextra", "regio inguinalis sinistra", "rechterlies", "linkerlies", "rechter liesstreek", "linker liesstreek"];

export const REGIOS: Buikregio[] = [
  { vlak: "regio.hypochondriaca.R", side: "R", nl: "gebied onder de rechterribbenboog", la: "regio hypochondriaca dextra", goed: HYPO, plek: "Het zijgebied van de bovenste rij, bedekt door de onderste ribben",
    orgaan: "het grootste deel van [[de lever|hepar]]", beeld: ["buik.voor", "o.hepar"], uitleg: "De bovenste rij heeft opzij twee gebieden onder de ribbenbogen. Rechts liggen daar vooral [[de lever|hepar]] en [[de galblaas|vesica biliaris]]." },
  { vlak: "regio.epigastrica", side: null, nl: "bovenbuik, middendeel", la: "regio epigastrica", goed: ["regio epigastrica", "epigastrium", "epigastrische regio", "maagstreek"], plek: "Het middelste gebied van de bovenste rij, tussen de ribbenbogen en boven de navel",
    orgaan: "het middendeel van [[de alvleesklier|pancreas]]", beeld: ["buik.diep", "o.pancreas"], uitleg: "Dit gebied ligt midden boven, tussen beide ribbenbogen. Hier projecteren onder meer een deel van [[de maag|gaster]] en het lichaam van [[de alvleesklier|pancreas]]." },
  { vlak: "regio.hypochondriaca.L", side: "L", nl: "gebied onder de linkerribbenboog", la: "regio hypochondriaca sinistra", goed: HYPO, plek: "Het zijgebied van de bovenste rij, bedekt door de onderste ribben",
    orgaan: "[[de milt|lien]]", beeld: ["buik.diep", "o.lien"], uitleg: "Onder de linkerribbenboog liggen [[de milt|lien]] en een deel van [[de maag|gaster]]." },
  { vlak: "regio.lumbalis.R", side: "R", nl: "rechterflank", la: "regio lateralis dextra", goed: FLANK, plek: "Het zijgebied van de middelste rij, naast de navelstreek",
    orgaan: "het verticale deel van [[het opstijgende deel van de dikke darm|colon ascendens]]", beeld: ["buik.dikkedarm", "o.colon.ascendens"], uitleg: "In de rechterflank ligt [[het opstijgende deel van de dikke darm|colon ascendens]] tegen de achterste buikwand. Dit gebied heet ook regio lumbalis." },
  { vlak: "regio.umbilicalis", side: null, nl: "navelstreek", la: "regio umbilicalis", goed: ["regio umbilicalis", "navelstreek", "navelgebied", "umbilicale regio", "umbilicus"], plek: "Het middelste van alle negen gebieden",
    orgaan: "het middendeel van [[de nuchtere darm|jejunum]]", beeld: ["buik.voor", "o.jejunum"], uitleg: "Dit is het middelste gebied, rond de navel. Erachter liggen vooral dunnedarmlussen." },
  { vlak: "regio.lumbalis.L", side: "L", nl: "linkerflank", la: "regio lateralis sinistra", goed: FLANK, plek: "Het zijgebied van de middelste rij, naast de navelstreek",
    orgaan: "het verticale deel van [[het dalende deel van de dikke darm|colon descendens]]", beeld: ["buik.dikkedarm", "o.colon.descendens"], uitleg: "In de linkerflank ligt [[het dalende deel van de dikke darm|colon descendens]]. Dit gebied heet ook regio lumbalis." },
  { vlak: "regio.inguinalis.R", side: "R", nl: "rechterliesstreek", la: "regio inguinalis dextra", goed: LIES, plek: "Het zijgebied van de onderste rij, naast het gebied boven het schaambeen",
    orgaan: "het begin van [[het wormvormig aanhangsel|appendix vermiformis]]", beeld: ["buik.dikkedarm", "o.appendix"], uitleg: "Rechtsonder liggen [[de blindedarm|caecum]] en het begin van [[het wormvormig aanhangsel|appendix vermiformis]]. Dit gebied heet ook regio iliaca." },
  { vlak: "regio.pubica", side: null, nl: "schaamstreek", la: "regio pubica", goed: ["regio pubica", "hypogastrium", "regio hypogastrica", "schaamstreek", "regio suprapubica", "suprapubische regio"], plek: "Het middelste gebied van de onderste rij, onder de navelstreek",
    orgaan: "een volle [[urineblaas|vesica urinaria]]", beeld: ["buik.diep", "o.vesica.urinaria"], uitleg: "Dit gebied ligt midden onder, boven [[het schaambeen|os pubis]]. Een volle [[blaas|vesica urinaria]] stijgt tot hier op." },
  { vlak: "regio.inguinalis.L", side: "L", nl: "linkerliesstreek", la: "regio inguinalis sinistra", goed: LIES, plek: "Het zijgebied van de onderste rij, naast het gebied boven het schaambeen",
    orgaan: "het begin van [[het S-vormige deel van de dikke darm|colon sigmoideum]]", uitleg: "Linksonder gaat [[het dalende deel|colon descendens]] over in [[het S-vormige deel van de dikke darm|colon sigmoideum]]. Dit gebied heet ook regio iliaca." },
];
