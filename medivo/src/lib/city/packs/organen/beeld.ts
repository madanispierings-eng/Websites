import type { Fout } from "./bouw";

/** Organen die herkenbaar op de eigen beelden staan. */
export interface BeeldOrgaan {
  id: string; gebied: 1 | 2 | 3 | 4 | 5 | 6; part: string; partTitle: string; tags: string[];
  nl: string; la: string; goed: string[];
  /** Eerste zoekopdracht: beeld en vlak. `zijde` bij gepaarde organen. */
  zoek: [beeld: string, vlak: string]; zoekZijde?: "linker" | "rechter";
  /** Markering om te benoemen; weggelaten als het vlak meer omvat dan het begrip. */
  noem?: [beeld: string, vlak: string]; noemZijde?: "links" | "rechts";
  /** Tweede beeld voor vergelijken (05). */
  ander?: [beeld: string, vlak: string];
  /** Naamloze omschrijving voor de tekstvariant. */
  omschrijving: string;
  duid: { vraag: string; goed: string; fouten: Fout[] };
  uitleg: string;
  beperking?: string;
}

const SIGMOID = "Op dit beeld vormt het S-vormige laatste deel één vlak met het dalende deel. De vraag gaat over het verticale deel.";
const CAECUM = "Op dit beeld is de blindedarm niet apart van het opstijgende deel afgegrensd.";

export const BEELD_ORGANEN: BeeldOrgaan[] = [
  {
    id: "trachea", gebied: 1, part: "luchtweg", partTitle: "Luchtweg", tags: ["hals", "luchtweg"], nl: "luchtpijp", la: "trachea", goed: ["luchtpijp", "trachea"],
    zoek: ["organen.voor", "o.trachea"], noem: ["organen.ribben", "o.trachea"], ander: ["buik.links", "o.trachea"],
    omschrijving: "Een buis in de middellijn van de hals, opengehouden door hoefijzervormige kraakbeenringen. Hij begint onder het ringkraakbeen en splitst in de borstkas in twee takken.",
    duid: { vraag: "Welk kenmerk hoort bij de achterwand van deze buis?", goed: "Daar ontbreekt kraakbeen en ligt glad spierweefsel", fouten: [["Daar is het kraakbeen het dikst", "De kraakbeenringen zijn juist aan de achterkant open."], ["Daar ligt een ring van bot", "In deze wand zit kraakbeen, geen bot."]] },
    uitleg: "[[De luchtpijp|Trachea]] ligt vóór [[de slokdarm|oesophagus]] en is herkenbaar aan de kraakbeenringen, die aan de achterkant open zijn.",
  },
  {
    id: "oesophagus", gebied: 1, part: "slokdarm", partTitle: "Slokdarm", tags: ["hals", "spijsvertering", "thorax"], nl: "slokdarm", la: "oesophagus", goed: ["slokdarm", "oesophagus", "oesofagus", "esophagus"],
    zoek: ["buik.voor", "o.oesophagus"], noem: ["buik.links", "o.oesophagus"], ander: ["buik.links", "o.oesophagus"],
    omschrijving: "Een gespierde buis die in de hals tegen de voorkant van de wervelkolom ligt, door de borstkas daalt en door het middenrif naar de maag loopt.",
    duid: { vraag: "Wat ligt in de hals direct vóór deze buis?", goed: "[[De luchtpijp|Trachea]]", fouten: [["[[Het borstbeen|Sternum]]", "Het borstbeen ligt lager, in de borstwand."], ["[[De wervelkolom|Columna vertebralis]]", "De wervelkolom ligt er juist achter."]] },
    uitleg: "[[De slokdarm|Oesophagus]] ligt achter [[de luchtpijp|trachea]] en vóór de wervelkolom, en heeft geen kraakbeenringen.",
  },
  {
    id: "cor", gebied: 2, part: "mediastinum", partTitle: "Midden van de borstkas", tags: ["thorax", "hart"], nl: "hart", la: "cor", goed: ["hart", "cor"],
    zoek: ["organen.voor", "o.cor"], noem: ["organen.ribben", "o.cor"], ander: ["buik.links", "o.cor"],
    omschrijving: "Een hol spierorgaan tussen de longen, vlak achter het borstbeen en rustend op het middenrif. De punt wijst naar linksvoor en naar beneden.",
    duid: { vraag: "Welk deel van het lichaam ligt direct onder dit orgaan?", goed: "[[Het middenrif|Diaphragma]]", fouten: [["[[De maag|Gaster]]", "Tussen dit orgaan en de maag ligt nog een spierplaat."], ["[[De luchtpijp|Trachea]]", "De luchtpijp ligt hoger."]] },
    uitleg: "[[Het hart|Cor]] ligt in het onderste middendeel van de borstkas, achter [[het borstbeen|sternum]], met de punt naar linksonder en naar voren.",
  },
  {
    id: "hepar", gebied: 3, part: "bovenbuik", partTitle: "Organen in de bovenbuik", tags: ["buik", "spijsvertering"], nl: "lever", la: "hepar", goed: ["lever", "hepar", "iecur", "jecur"],
    zoek: ["buik.voor", "o.hepar"], noem: ["buik.links", "o.hepar"], ander: ["buik.links", "o.hepar"],
    omschrijving: "Het grootste orgaan van de buikholte. Het ligt vooral rechts, vlak onder het middenrif, en maakt gal.",
    duid: { vraag: "Waar ligt de grootste kwab van dit orgaan?", goed: "Rechts onder het middenrif", fouten: [["Links onder het middenrif", "Links reikt de kleinere kwab tot over de maag."], ["Achter het buikvlies naast de wervelkolom", "Dit orgaan ligt grotendeels binnen de buikvliesholte."]] },
    uitleg: "[[De lever|Hepar]] vult het gebied rechtsboven in de buik, direct onder het middenrif, en loopt door tot links van het midden.",
  },
  {
    id: "gaster", gebied: 3, part: "bovenbuik", partTitle: "Organen in de bovenbuik", tags: ["buik", "spijsvertering"], nl: "maag", la: "gaster", goed: ["maag", "gaster", "ventriculus"],
    zoek: ["organen.voor", "o.gaster"], noem: ["buik.voor", "o.gaster"], ander: ["buik.links", "o.gaster"],
    omschrijving: "Een rekbare zak links boven in de buik. Een grote en een kleine bocht begrenzen hem. Hij ligt tussen de slokdarm en de twaalfvingerige darm.",
    duid: { vraag: "Welk orgaan ligt achter het onderste deel van dit orgaan?", goed: "[[De alvleesklier|Pancreas]]", fouten: [["[[De galblaas|Vesica biliaris]]", "De galblaas ligt rechts, tegen de onderkant van de lever."], ["[[De urineblaas|Vesica urinaria]]", "De urineblaas ligt in het bekken."]] },
    uitleg: "[[De maag|Gaster]] ligt links boven in de buik, deels achter de linker leverkwab. Achter de maag ligt [[de alvleesklier|pancreas]].",
  },
  {
    id: "lien", gebied: 3, part: "bovenbuik", partTitle: "Organen in de bovenbuik", tags: ["buik", "afweer"], nl: "milt", la: "lien", goed: ["milt", "lien", "splen"],
    zoek: ["buik.diep", "o.lien"], noem: ["buik.links", "o.lien"], ander: ["buik.achter", "o.lien"],
    omschrijving: "Een orgaan van het afweersysteem, links achter in de bovenbuik, tegen het middenrif. Het ruimt oude rode bloedcellen op.",
    duid: { vraag: "Welk deel van een ander orgaan reikt tot de hilus van dit orgaan?", goed: "De staart van [[de alvleesklier|pancreas]]", fouten: [["De kop van [[de alvleesklier|pancreas]]", "De kop ligt juist in de bocht van de twaalfvingerige darm."], ["De bodem van [[de galblaas|vesica biliaris]]", "De galblaas ligt aan de rechterkant."]] },
    uitleg: "[[De milt|Lien]] ligt links achter in de bovenbuik, tussen de maag en het middenrif en boven de linkernier.",
  },
  {
    id: "vesica-fellea", gebied: 3, part: "bovenbuik", partTitle: "Organen in de bovenbuik", tags: ["buik", "spijsvertering"], nl: "galblaas", la: "vesica biliaris", goed: ["galblaas", "vesica biliaris", "vesica fellea"],
    zoek: ["buik.voor", "o.vesica.fellea"],
    omschrijving: "Een peervormig zakje tegen de onderkant van de lever. Het slaat gal op en dikt die in.",
    duid: { vraag: "Via welke gang verlaat de gal dit zakje?", goed: "[[De galblaasgang|Ductus cysticus]]", fouten: [["[[De alvleesklierbuis|Ductus pancreaticus]]", "Deze buis voert alvleeskliersap af."], ["[[De urineleider|Ureter]]", "De urineleider voert urine af."]] },
    uitleg: "[[De galblaas|Vesica biliaris]] ligt tegen de onderkant van de rechterhelft van [[de lever|hepar]]. Van voren steekt alleen de onderrand uit.",
  },
  {
    id: "jejunum", gebied: 3, part: "darm", partTitle: "Darmen", tags: ["buik", "spijsvertering", "darm"], nl: "nuchtere darm", la: "jejunum", goed: ["jejunum", "nuchtere darm"],
    zoek: ["organen.voor", "o.jejunum"], noem: ["buik.voor", "o.jejunum"], ander: ["buik.links", "o.jejunum"],
    omschrijving: "Het middelste van de drie delen van de dunne darm. Het begint waar de darm bij de linkerkant van de tweede lendenwervel weer binnen de buikvliesholte komt.",
    duid: { vraag: "Waar liggen de lussen van dit darmdeel vooral?", goed: "Linksboven van het midden van de buik", fouten: [["Rechtsonder, tot in het bekken", "Daar ligt vooral het laatste deel van de dunne darm."], ["Als een lijst rond de andere darmlussen", "Zo ligt de dikke darm."]] },
    uitleg: "[[De nuchtere darm|Jejunum]] ligt meer linksboven en [[de kronkeldarm|ileum]] meer rechtsonder. De overgang is geleidelijk.",
    beperking: "De grens tussen de twee dundarmdelen is in werkelijkheid geleidelijk. Het beeld trekt één scheiding.",
  },
  {
    id: "ileum", gebied: 3, part: "darm", partTitle: "Darmen", tags: ["buik", "spijsvertering", "darm"], nl: "kronkeldarm", la: "ileum", goed: ["ileum", "kronkeldarm"],
    zoek: ["organen.voor", "o.ileum"], noem: ["buik.voor", "o.ileum"], ander: ["buik.links", "o.ileum"],
    omschrijving: "Het laatste deel van de dunne darm. Het mondt met een klep uit in de blindedarm.",
    duid: { vraag: "Welke stof wordt vooral in het laatste stuk van dit darmdeel opgenomen?", goed: "Vitamine B12", fouten: [["IJzer", "IJzer wordt vooral in de twaalfvingerige darm en het begin van de nuchtere darm opgenomen."], ["Alcohol", "Alcohol wordt al in de maag en het begin van de dunne darm opgenomen."]] },
    uitleg: "[[De kronkeldarm|Ileum]] ligt vooral rechtsonder en deels in het bekken, en eindigt bij [[de blindedarm|caecum]].",
    beperking: "De grens tussen de twee dundarmdelen is in werkelijkheid geleidelijk. Het beeld trekt één scheiding.",
  },
  {
    id: "colon-transversum", gebied: 3, part: "darm", partTitle: "Darmen", tags: ["buik", "spijsvertering", "darm"], nl: "dwarse deel van de dikke darm", la: "colon transversum", goed: ["colon transversum", "dwarse colon", "dwars colon", "transversum", "dwarse deel van de dikke darm", "dwarse dikke darm"],
    zoek: ["buik.voor", "o.colon.transversum"], noem: ["buik.dikkedarm", "o.colon.transversum"], ander: ["buik.links", "o.colon.transversum"],
    omschrijving: "Het deel van de dikke darm dat van de bocht bij de lever naar de bocht bij de milt loopt.",
    duid: { vraag: "Hoe zit dit darmdeel aan de achterwand van de buik vast?", goed: "Met een eigen ophangband, het mesocolon", fouten: [["Het ligt er direct tegenaan, achter het buikvlies", "Dat geldt voor het opstijgende en dalende deel."], ["Met de ronde leverband", "De ronde leverband loopt van de navel naar de lever."]] },
    uitleg: "[[Het dwarse deel van de dikke darm|Colon transversum]] hangt aan een eigen ophangband en kan daardoor per persoon hoger of lager liggen.",
  },
  {
    id: "appendix", gebied: 3, part: "darm", partTitle: "Darmen", tags: ["buik", "darm"], nl: "wormvormig aanhangsel", la: "appendix vermiformis", goed: ["appendix", "appendix vermiformis", "wormvormig aanhangsel", "wormvormige aanhangsel"],
    zoek: ["buik.dikkedarm", "o.appendix"], noem: ["buik.dikkedarm", "o.appendix"],
    omschrijving: "Een dun, blind eindigend buisje aan het begin van de dikke darm, met veel afweerweefsel in de wand.",
    duid: { vraag: "Aan welk darmdeel zit dit buisje vast?", goed: "[[De blindedarm|Caecum]]", fouten: [["[[Het S-vormige deel van de dikke darm|Colon sigmoideum]]", "Dat deel ligt aan de linkerkant."], ["[[De twaalfvingerige darm|Duodenum]]", "Dat deel ligt hoog in de buik, rond de alvleesklierkop."]] },
    uitleg: "[[Het wormvormig aanhangsel|Appendix vermiformis]] zit vast aan [[de blindedarm|caecum]]. In de volksmond heet het vaak zelf blindedarm, maar dat is een ander darmdeel.",
  },
  {
    id: "duodenum", gebied: 4, part: "klier-darm", partTitle: "Alvleesklier en twaalfvingerige darm", tags: ["buik", "spijsvertering", "darm"], nl: "twaalfvingerige darm", la: "duodenum", goed: ["duodenum", "twaalfvingerige darm", "twaalfvingerigedarm", "12-vingerige darm"],
    zoek: ["buik.diep", "o.duodenum"], noem: ["buik.diep", "o.duodenum"],
    omschrijving: "Het eerste deel van de dunne darm. Het ligt als een C om de kop van de alvleesklier en ontvangt gal en alvleeskliersap.",
    duid: { vraag: "Welk orgaandeel ligt in de C-vormige bocht?", goed: "De kop van [[de alvleesklier|pancreas]]", fouten: [["De staart van [[de alvleesklier|pancreas]]", "De staart wijst juist naar de milt."], ["De onderpool van [[de linkernier|ren sinister]]", "De bocht ligt rechts van het midden."]] },
    uitleg: "[[De twaalfvingerige darm|Duodenum]] ligt C-vormig om de alvleesklierkop en, op het begin na, achter het buikvlies.",
  },
  {
    id: "pancreas", gebied: 4, part: "klier-darm", partTitle: "Alvleesklier en twaalfvingerige darm", tags: ["buik", "spijsvertering"], nl: "alvleesklier", la: "pancreas", goed: ["pancreas", "alvleesklier"],
    zoek: ["buik.diep", "o.pancreas"], noem: ["buik.diep", "o.pancreas"], ander: ["buik.voor", "o.pancreas"],
    omschrijving: "Een langwerpige klier dwars over de achterwand van de bovenbuik, die spijsverteringsenzymen en insuline maakt.",
    duid: { vraag: "Hoe ligt dit orgaan ten opzichte van de maag?", goed: "Erachter", fouten: [["Ervoor", "Tussen de voorste buikwand en de maag ligt dit orgaan niet."], ["Erboven, tegen het middenrif", "Boven de maag vind je links het middenrif en de linker leverkwab."]] },
    uitleg: "[[De alvleesklier|Pancreas]] ligt achter de maag. De kop ligt in de bocht van [[de twaalfvingerige darm|duodenum]], de staart wijst naar [[de milt|lien]].",
  },
  {
    id: "ren", gebied: 4, part: "urinewegen", partTitle: "Nier, bijnier en urineleider", tags: ["buik", "urinewegen"], nl: "nier", la: "ren", goed: ["nier", "ren", "linkernier", "rechternier", "linker nier", "rechter nier", "ren sinister", "ren dexter"],
    zoek: ["buik.diep", "o.ren.L"], zoekZijde: "linker", noem: ["buik.achter", "o.ren.R"], noemZijde: "rechts", ander: ["buik.links", "o.ren.L"],
    omschrijving: "Een gepaard, boonvormig orgaan tegen de achterste buikwand, dat bloed filtert en urine maakt.",
    duid: { vraag: "Waar ligt dit orgaan ten opzichte van het buikvlies?", goed: "Achter het buikvlies", fouten: [["Binnen de buikvliesholte, aan een ophangband", "Dat geldt bijvoorbeeld voor de maag en de meeste dundarmlussen."], ["Onder het buikvlies, in het kleine bekken", "Daar ligt de urineblaas."]] },
    uitleg: "[[De nier|Ren]] ligt achter het buikvlies naast de wervelkolom. De holle rand wijst naar het midden.",
  },
  {
    id: "suprarenalis", gebied: 4, part: "urinewegen", partTitle: "Nier, bijnier en urineleider", tags: ["buik", "hormonen"], nl: "bijnier", la: "glandula suprarenalis", goed: ["bijnier", "glandula suprarenalis", "glandula adrenalis", "suprarenalis", "linkerbijnier", "rechterbijnier"],
    zoek: ["buik.diep", "o.gl.suprarenalis.L"], zoekZijde: "linker", noem: ["buik.achter", "o.gl.suprarenalis.R"], noemZijde: "rechts", ander: ["buik.achter", "o.gl.suprarenalis.L"],
    omschrijving: "Een gepaard kliertje boven op de bovenpool van een ander orgaan. De schors maakt onder meer cortisol, het merg adrenaline.",
    duid: { vraag: "Waarop ligt dit kliertje?", goed: "Op de bovenpool van [[de nier|ren]]", fouten: [["Op de onderpool van [[de nier|ren]]", "Het ligt aan de bovenkant."], ["In de hilus van [[de milt|lien]]", "Daar reikt de staart van de alvleesklier."]] },
    uitleg: "[[De bijnier|Glandula suprarenalis]] ligt als een kapje op de bovenpool van [[de nier|ren]], achter het buikvlies.",
  },
  {
    id: "ureter", gebied: 4, part: "urinewegen", partTitle: "Nier, bijnier en urineleider", tags: ["buik", "bekken", "urinewegen"], nl: "urineleider", la: "ureter", goed: ["ureter", "urineleider", "linker urineleider", "rechter urineleider", "linkerureter", "rechterureter"],
    zoek: ["buik.diep", "o.ureter.L"], zoekZijde: "linker", noem: ["buik.diep", "o.ureter.L"], noemZijde: "links", ander: ["buik.achter", "o.ureter.L"],
    omschrijving: "Een dunne, gespierde buis die met peristaltiek urine van het nierbekken naar de blaas brengt.",
    duid: { vraag: "Op welke spier daalt deze buis in de buik af?", goed: "[[De grote lendenspier|Musculus psoas major]]", fouten: [["[[De rechte buikspier|Musculus rectus abdominis]]", "Deze spier ligt in de voorste buikwand."], ["[[De grote bilspier|Musculus gluteus maximus]]", "Deze spier ligt buiten het bekken aan de achterkant."]] },
    uitleg: "[[De urineleider|Ureter]] daalt achter het buikvlies over [[de grote lendenspier|musculus psoas major]] af naar de achterkant van de blaas.",
  },
  {
    id: "colon-ascendens", gebied: 4, part: "dikke-darm", partTitle: "Dikke darm tegen de achterwand", tags: ["buik", "darm"], nl: "opstijgende deel van de dikke darm", la: "colon ascendens", goed: ["colon ascendens", "opstijgende colon", "opstijgend colon", "opstijgende deel van de dikke darm", "opstijgende dikke darm"],
    zoek: ["buik.voor", "o.colon.ascendens"], ander: ["buik.dikkedarm", "o.colon.ascendens"],
    omschrijving: "Het deel van de dikke darm dat aan de rechterkant van de buik omhoog loopt naar de bocht onder de lever.",
    duid: { vraag: "Waar gaat dit darmdeel over in het volgende?", goed: "Bij de bocht onder [[de lever|hepar]]", fouten: [["Bij de bocht naast [[de milt|lien]]", "Daar begint het dalende deel."], ["In het kleine bekken", "Daar ligt de overgang naar de endeldarm."]] },
    uitleg: "[[Het opstijgende deel van de dikke darm|Colon ascendens]] ligt rechts, tegen de achterste buikwand en achter het buikvlies.",
    beperking: CAECUM,
  },
  {
    id: "colon-descendens", gebied: 4, part: "dikke-darm", partTitle: "Dikke darm tegen de achterwand", tags: ["buik", "darm"], nl: "dalende deel van de dikke darm", la: "colon descendens", goed: ["colon descendens", "dalende colon", "dalend colon", "afdalende colon", "afdalend colon", "dalende deel van de dikke darm", "afdalende deel van de dikke darm"],
    zoek: ["buik.dikkedarm", "o.colon.descendens"], ander: ["buik.links", "o.colon.descendens"],
    omschrijving: "Het deel van de dikke darm dat links van de bocht bij de milt omlaag loopt tot aan het S-vormige deel.",
    duid: { vraag: "Waar ligt dit darmdeel ten opzichte van het buikvlies?", goed: "Grotendeels erachter, tegen de achterste buikwand", fouten: [["Vrij in de buikvliesholte aan een lange ophangband", "Dat past bij het dwarse en het S-vormige deel."], ["Vóór de lussen van de dunne darm, tegen de voorste buikwand", "Dit deel ligt juist achter in de flank."]] },
    uitleg: "[[Het dalende deel van de dikke darm|Colon descendens]] ligt links tegen de achterste buikwand en gaat over in [[het S-vormige deel|colon sigmoideum]].",
    beperking: SIGMOID,
  },
  {
    id: "aorta-abdominalis", gebied: 4, part: "vaten", partTitle: "Grote vaten", tags: ["buik", "vaten"], nl: "buikaorta", la: "aorta abdominalis", goed: ["aorta abdominalis", "buikaorta", "aorta", "abdominale aorta", "buikslagader", "grote buikslagader"],
    zoek: ["buik.diep", "o.aorta.abdominalis"], noem: ["buik.diep", "o.aorta.abdominalis"],
    omschrijving: "Het grote bloedvat vlak voor de lendenwervels, dat onder het middenrif begint en ter hoogte van de vierde lendenwervel splitst.",
    duid: { vraag: "Welk groot vat loopt aan de rechterkant van de persoon naast dit vat?", goed: "[[De onderste holle ader|Vena cava inferior]]", fouten: [["[[De poortader|Vena portae]]", "De poortader loopt achter de alvleesklierhals naar de lever."], ["[[De bovenste holle ader|Vena cava superior]]", "Dat vat ligt in de borstkas."]] },
    uitleg: "[[De buikaorta|Aorta abdominalis]] ligt iets links van het midden voor de lendenwervels en splitst bij L4.",
  },
  {
    id: "rectum", gebied: 5, part: "algemeen", partTitle: "Blaas en endeldarm", tags: ["bekken", "darm"], nl: "endeldarm", la: "rectum", goed: ["rectum", "endeldarm"],
    zoek: ["buik.links", "o.rectum"], noem: ["buik.links", "o.rectum"], ander: ["buik.dikkedarm", "o.rectum"],
    omschrijving: "Het darmdeel in het kleine bekken, vlak voor het heiligbeen en het staartbeen. Het gaat over in het anale kanaal.",
    duid: { vraag: "Welk bot ligt direct achter dit darmdeel?", goed: "[[Het heiligbeen|Os sacrum]]", fouten: [["[[Het schaambeen|Os pubis]]", "Dit bot ligt aan de voorkant, vlak voor de blaas."], ["[[Het dijbeen|Femur]]", "Dit bot ligt buiten het bekken."]] },
    uitleg: "[[De endeldarm|Rectum]] volgt de holle voorkant van [[het heiligbeen|os sacrum]] en ligt achter in het bekken.",
  },
  {
    id: "vesica-urinaria", gebied: 5, part: "algemeen", partTitle: "Blaas en endeldarm", tags: ["bekken", "urinewegen"], nl: "urineblaas", la: "vesica urinaria", goed: ["urineblaas", "blaas", "vesica urinaria"],
    zoek: ["buik.diep", "o.vesica.urinaria"], noem: ["buik.links", "o.vesica.urinaria"], ander: ["buik.links", "o.vesica.urinaria"],
    omschrijving: "Een rekbaar, gespierd reservoir direct achter het schaambeen. Twee buizen monden aan de achterkant uit.",
    duid: { vraag: "Welk bot ligt direct vóór dit orgaan?", goed: "[[Het schaambeen|Os pubis]]", fouten: [["[[Het heiligbeen|Os sacrum]]", "Dit bot ligt achter de endeldarm."], ["[[Het zitbeen|Os ischii]]", "Dit bot ligt lager en meer naar achteren."]] },
    uitleg: "[[De urineblaas|Vesica urinaria]] ligt vooraan in het bekken, achter de schaamvoeg. Een volle blaas stijgt erboven uit.",
  },
];
