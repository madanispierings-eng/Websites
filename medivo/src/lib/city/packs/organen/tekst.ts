import type { ClassifyStep, Question } from "../../types";
import { kies, maakVraag, rijg, typ, type Extra, type maakWijs } from "./bouw";

/** Structuren zonder eigen beeld en ligging ten opzichte van elkaar. */
export interface TekstDoel { id: string; gebied: 1 | 2 | 5 | 6; part: string; partTitle: string; tags: string[]; nl: string; la: string; goed: string[] }

export const TEKST_DOELEN: TekstDoel[] = [
  { id: "larynx", gebied: 1, part: "luchtweg", partTitle: "Luchtweg", tags: ["hals", "luchtweg"], nl: "strottenhoofd", la: "larynx", goed: ["strottenhoofd", "larynx"] },
  { id: "epiglottis", gebied: 1, part: "luchtweg", partTitle: "Luchtweg", tags: ["hals", "luchtweg"], nl: "strotklepje", la: "epiglottis", goed: ["strotklepje", "strottenklepje", "strotteklepje", "strottenklep", "strotklep", "epiglottis"] },
  { id: "thyroidea", gebied: 1, part: "klieren", partTitle: "Klieren in de hals", tags: ["hals", "hormonen"], nl: "schildklier", la: "glandula thyroidea", goed: ["schildklier", "glandula thyroidea", "glandula thyreoidea"] },
  { id: "bronchus-dexter", gebied: 2, part: "longen", partTitle: "Longen en luchtwegen", tags: ["thorax", "luchtweg"], nl: "rechterhoofdbronchus", la: "bronchus principalis dexter", goed: ["rechterhoofdbronchus", "rechter hoofdbronchus", "bronchus principalis dexter", "hoofdbronchus rechts"] },
  { id: "pulmo-dexter", gebied: 2, part: "longen", partTitle: "Longen en luchtwegen", tags: ["thorax", "luchtweg"], nl: "rechterlong", la: "pulmo dexter", goed: ["rechterlong", "rechter long", "pulmo dexter", "long rechts"] },
  { id: "pulmo-sinister", gebied: 2, part: "longen", partTitle: "Longen en luchtwegen", tags: ["thorax", "luchtweg"], nl: "linkerlong", la: "pulmo sinister", goed: ["linkerlong", "linker long", "pulmo sinister", "long links"] },
  { id: "mediastinum", gebied: 2, part: "mediastinum", partTitle: "Midden van de borstkas", tags: ["thorax"], nl: "mediastinum", la: "mediastinum", goed: ["mediastinum", "middenschot van de borstkas"] },
  { id: "diaphragma", gebied: 2, part: "middenrif", partTitle: "Middenrif", tags: ["thorax", "buik"], nl: "middenrif", la: "diaphragma", goed: ["middenrif", "diaphragma", "diafragma"] },
  { id: "uterus", gebied: 5, part: "vrouwelijk", partTitle: "Vrouwelijke bekkenorganen", tags: ["bekken", "voortplanting"], nl: "baarmoeder", la: "uterus", goed: ["baarmoeder", "uterus"] },
  { id: "ovarium", gebied: 5, part: "vrouwelijk", partTitle: "Vrouwelijke bekkenorganen", tags: ["bekken", "voortplanting"], nl: "eierstok", la: "ovarium", goed: ["eierstok", "eierstokken", "ovarium", "ovaria"] },
  { id: "tuba-uterina", gebied: 5, part: "vrouwelijk", partTitle: "Vrouwelijke bekkenorganen", tags: ["bekken", "voortplanting"], nl: "eileider", la: "tuba uterina", goed: ["eileider", "eileiders", "tuba uterina", "salpinx", "tuba", "tuba fallopii"] },
  { id: "excavatio-rectouterina", gebied: 5, part: "vrouwelijk", partTitle: "Vrouwelijke bekkenorganen", tags: ["bekken", "buikvlies"], nl: "holte van Douglas", la: "excavatio rectouterina", goed: ["holte van Douglas", "cavum Douglasi", "Douglas", "ruimte van Douglas", "excavatio rectouterina", "excavatio recto-uterina"] },
  { id: "prostata", gebied: 5, part: "mannelijk", partTitle: "Mannelijke bekkenorganen", tags: ["bekken", "voortplanting", "urinewegen"], nl: "prostaat", la: "prostata", goed: ["prostaat", "prostata", "voorstanderklier"] },
  { id: "ligging-nieren", gebied: 6, part: "ligging", partTitle: "Ligging ten opzichte van elkaar", tags: ["buik", "urinewegen"], nl: "hoogteverschil van de nieren", la: "hoogteverschil van de nieren", goed: [] },
  { id: "ligging-nierpoort", gebied: 6, part: "ligging", partTitle: "Ligging ten opzichte van elkaar", tags: ["buik", "vaten", "urinewegen"], nl: "volgorde in de nierpoort", la: "hilum renale", goed: [] },
  { id: "ligging-milt-ribben", gebied: 6, part: "ligging", partTitle: "Ligging ten opzichte van elkaar", tags: ["buik", "ribben"], nl: "ribben over de milt", la: "ribben over de milt", goed: [] },
  { id: "ligging-middenrif", gebied: 6, part: "ligging", partTitle: "Ligging ten opzichte van elkaar", tags: ["thorax", "buik", "vaten"], nl: "doorgangen in het middenrif", la: "doorgangen in het diaphragma", goed: [] },
  { id: "ligging-urineleider", gebied: 6, part: "ligging", partTitle: "Ligging ten opzichte van elkaar", tags: ["bekken", "vaten", "urinewegen"], nl: "kruising van urineleider en baarmoederslagader", la: "kruising van ureter en arteria uterina", goed: [] },
  { id: "ligging-buikvlies", gebied: 6, part: "ligging", partTitle: "Ligging ten opzichte van elkaar", tags: ["buik", "buikvlies"], nl: "ligging ten opzichte van het buikvlies", la: "ligging ten opzichte van het peritoneum", goed: [] },
];

const DOORSNEDE = "Er is nog geen gecontroleerde doorsnede. De doorsnede is daarom in woorden beschreven.";
const BEELD_ONTBREEKT = "Van deze structuur is nog geen gecontroleerd beeld beschikbaar.";
const orienteer = () => kies("orientatie", "Eerst oriënteren. Een dwarse CT-doorsnede bekijk je volgens afspraak vanaf de voeten. Waar in beeld ligt de linkerkant van de persoon?", "Rechts in beeld", [["Links in beeld", "Links in beeld ligt de rechterkant van de persoon."], ["Bovenaan in beeld", "Bovenaan ligt de voorkant."]]);
const indeel = (id: string, prompt: string, bins: [string, string][], items: [string, string, string][], fout: string): ClassifyStep => ({
  id, kind: "classify", prompt, bins: bins.map(([b, label]) => ({ id: b, label })), items: items.map(([i, label]) => ({ id: i, label })),
  accepted: Object.fromEntries(items.map(([i, , bin]) => [i, [bin]])), errors: { "*": fout },
});

export function tekstVragen(wijs: ReturnType<typeof maakWijs>): Question[] {
  const maak = maakVraag("organen", "openstax-ap2");
  const goedVan = (id: string) => TEKST_DOELEN.find((d) => d.id === id)!.goed;
  /** Naam typen bij een omschrijving, daarna een tweede controle op de ligging. */
  const noem = (id: string, stem: string, tweede: ReturnType<typeof kies>, uitleg: string, extra: Extra = {}) =>
    maak(`organen.${id}`, 1, "01", stem, [typ("naam", "Typ de naam van deze structuur.", goedVan(id), "Let op de ligging en het genoemde kenmerk in de omschrijving."), tweede], uitleg, { limitation: BEELD_ONTBREEKT, ...extra });

  return [
    noem("larynx", "Een kraakbenig orgaan in de hals, tussen de keelholte en de luchtpijp. De stembanden liggen erin.",
      kies("ligging", "Welk kraakbeen vormt de zichtbare adamsappel?", "[[Het schildkraakbeen|Cartilago thyroidea]]", [["[[Het ringkraakbeen|Cartilago cricoidea]]", "Dit ligt lager en vormt een volledige ring."], ["[[Het bekerkraakbeen|Cartilago arytenoidea]]", "Dit ligt achter en beweegt de stembanden."]]),
      "[[Het strottenhoofd|Larynx]] verbindt de keelholte met de luchtpijp en bevat de stembanden. Het schildkraakbeen vormt de voorkant."),
    maak("organen.larynx", 2, "05", "Beschreven lengtedoorsnede door het midden van hals en borstkas. Volg de ingeademde lucht.", [
      rijg("volgorde", "Zet de delen in volgorde, van boven naar beneden.", [["pharynx", "[[Keelholte|Pharynx]]"], ["larynx", "[[Strottenhoofd|Larynx]]"], ["trachea", "[[Luchtpijp|Trachea]]"], ["bronchus", "[[Hoofdbronchus|Bronchus principalis]]"]], "De lucht gaat van de keelholte via de stembanden naar de luchtpijp en pas daarna naar links of rechts."),
      kies("duiding", "Op welke hoogte gaat het deel met de stembanden over in het volgende deel?", "Ter hoogte van C6", [["Ter hoogte van C2", "Bij C2 ligt nog de keelholte."], ["Ter hoogte van T10", "Bij T10 gaat de slokdarm door het middenrif."]]),
    ], "[[Het strottenhoofd|Larynx]] ligt tussen keelholte en luchtpijp. De overgang bij het ringkraakbeen ligt ongeveer ter hoogte van C6.", { limitation: DOORSNEDE }),

    noem("epiglottis", "Een bladvormig stuk elastisch kraakbeen achter de tongbasis. Bij slikken klapt het over de ingang van de luchtweg.",
      kies("ligging", "Wat voorkomt deze beweging?", "Dat voedsel in de luchtweg komt", [["Dat lucht in de longen komt", "Tijdens ademen staat de ingang juist open."], ["Dat voedsel in de neusholte komt", "Dat doet het zachte gehemelte."]]),
      "[[Het strotklepje|Epiglottis]] ligt achter de tongbasis en helpt bij slikken de ingang van het strottenhoofd af te dekken."),
    maak("organen.epiglottis", 2, "05", "Beschreven lengtedoorsnede door het midden van de keel, ter hoogte van de tongbasis.", [
      rijg("volgorde", "Zet de structuren in volgorde, van voren naar achteren.", [["tongbasis", "Tongbasis"], ["epiglottis", "[[Strotklepje|Epiglottis]]"], ["ingang", "Ingang van [[het strottenhoofd|larynx]]"], ["achterwand", "Achterwand van [[de keelholte|pharynx]]"]], "Het klepje staat direct achter de tong en vóór de ingang die het bij slikken afdekt."),
    ], "[[Het strotklepje|Epiglottis]] staat tussen de tongbasis en de ingang van het strottenhoofd.", { limitation: DOORSNEDE }),

    noem("thyroidea", "Een vlindervormige klier laag voor in de hals. Twee kwabben zijn verbonden door een smalle brug.",
      kies("ligging", "Waar ligt de smalle brug?", "Vóór [[de luchtpijp|trachea]]", [["Achter [[de slokdarm|oesophagus]]", "Achter de slokdarm ligt de wervelkolom."], ["Tussen [[de luchtpijp|trachea]] en [[de slokdarm|oesophagus]]", "Die liggen vrijwel tegen elkaar aan."]]),
      "[[De schildklier|Glandula thyroidea]] ligt met de isthmus vóór de bovenste kraakbeenringen van de luchtpijp."),
    maak("organen.thyroidea", 2, "05", "Beschreven dwarsdoorsnede door het midden van de onderhals.", [
      rijg("volgorde", "Zet de structuren in volgorde, van voren naar achteren.", [["thyroidea", "Isthmus van [[de schildklier|glandula thyroidea]]"], ["trachea", "[[Luchtpijp|Trachea]]"], ["oesophagus", "[[Slokdarm|Oesophagus]]"], ["wervel", "[[Wervellichaam|Corpus vertebrae]]"]], "De klierbrug ligt het meest oppervlakkig. Daarna komen luchtweg, voedselweg en wervel."),
    ], "Van voren naar achteren liggen hier de isthmus van [[de schildklier|glandula thyroidea]], de luchtpijp, de slokdarm en het wervellichaam.", { limitation: DOORSNEDE }),

    maak("organen.bronchus-dexter", 1, "01", "Een ingeademd voorwerp belandt vaker in de ene long dan in de andere.", [
      wijs("aanwijzen", "Wijs de luchtwegtakken aan van de long waarin het voorwerp het vaakst belandt.", "organen.voor", ["o.bronchi.R"]),
      kies("reden", "Waardoor komt dat?", "Deze hoofdtak is wijder, korter en loopt steiler", [["Deze hoofdtak is nauwer, langer en loopt vlakker", "Dat beschrijft de andere kant."], ["Deze hoofdtak begint hoger, boven het strottenhoofd", "Beide hoofdtakken beginnen bij de splitsing van de luchtpijp."]]),
    ], "[[De rechterhoofdbronchus|Bronchus principalis dexter]] is wijder, korter en steiler dan de linker. Een ingeademd voorwerp komt daardoor vaker rechts terecht."),
    maak("organen.bronchus-dexter", 2, "01", "Bij de splitsing van de luchtpijp ontstaan twee hoofdtakken. Deze is de kortste, wijdste en steilste van de twee.", [
      typ("naam", "Typ de volledige naam, met de zijde.", goedVan("bronchus-dexter"), "Noem een hoofdbronchus en zet de juiste zijde erbij."),
    ], "[[De rechterhoofdbronchus|Bronchus principalis dexter]] zet de richting van de luchtpijp het meest voort."),

    maak("organen.pulmo-dexter", 1, "01", "Deze long heeft drie kwabben en naast een schuine ook een horizontale spleet.", [
      typ("naam", "Typ de naam van deze long, met de zijde.", goedVan("pulmo-dexter"), "Tel het aantal kwabben per long."),
    ], "[[De rechterlong|Pulmo dexter]] heeft een boven-, midden- en onderkwab. De horizontale spleet scheidt de boven- en middenkwab.", { limitation: BEELD_ONTBREEKT }),
    maak("organen.pulmo-dexter", 2, "05", "Je vergelijkt beide longen in een beschreven beeldreeks.", [
      orienteer(),
      indeel("vergelijken", "Leg elk kenmerk bij de juiste long.", [["rechts", "Rechterlong"], ["links", "Linkerlong"]], [["middenkwab", "Heeft een middenkwab", "rechts"], ["horizontaal", "Heeft een horizontale spleet", "rechts"], ["lingula", "Heeft een tongvormig uitsteeksel, de lingula", "links"], ["inkeping", "Heeft een duidelijke inkeping door het hart", "links"]], "Het hart neemt links ruimte in. De extra kwab en spleet zitten aan de andere kant."),
    ], "Alleen [[de rechterlong|pulmo dexter]] heeft een middenkwab en een horizontale spleet. Links zitten de lingula en de hartinkeping.", { limitation: DOORSNEDE }),

    maak("organen.pulmo-sinister", 1, "01", "Deze long heeft twee kwabben en een inkeping door het hart.", [
      typ("naam", "Typ de naam van deze long, met de zijde.", goedVan("pulmo-sinister"), "De hartpunt wijst naar één kant en laat daar minder ruimte over."),
      kies("spleet", "Welke spleet scheidt de twee kwabben?", "[[De schuine spleet|Fissura obliqua]]", [["[[De horizontale spleet|Fissura horizontalis]]", "Deze komt alleen voor in de long met drie kwabben."], ["[[De lengtespleet|Fissura longitudinalis cerebri]]", "Deze scheidt de hersenhelften."]]),
    ], "[[De linkerlong|Pulmo sinister]] heeft een boven- en een onderkwab, gescheiden door de schuine spleet.", { limitation: BEELD_ONTBREEKT }),
    maak("organen.pulmo-sinister", 2, "05", "Op een beschreven dwarse CT-doorsnede ligt rechts in beeld een long. Een tongvormig deel van de bovenkwab ligt tegen het hart.", [
      orienteer(),
      typ("naam", "Typ de naam van deze long, met de zijde.", goedVan("pulmo-sinister"), "Combineer de kijkrichting met het tongvormige deel."),
    ], "Rechts in beeld ligt de linkerkant van de persoon. Het tongvormige deel is de lingula, een deel van de bovenkwab van [[de linkerlong|pulmo sinister]].", { limitation: DOORSNEDE, difficulty: 3 }),

    noem("mediastinum", "De ruimte in de borstkas tussen de twee longholten, van het borstbeen tot de wervelkolom.",
      kies("grens", "Wat begrenst deze ruimte aan de onderkant?", "[[Het middenrif|Diaphragma]]", [["[[De lever|Hepar]]", "Tussen deze ruimte en de lever ligt nog een spierplaat."], ["[[Het sleutelbeen|Clavicula]]", "Dit bot ligt bij de bovenkant van de borstkas."]]),
      "Het mediastinum is het middendeel van de borstkas, met onder andere hart, grote vaten, luchtpijp en slokdarm."),
    maak("organen.mediastinum", 2, "05", "Je bekijkt een beschreven dwarsdoorsnede door de borstkas.", [
      indeel("indelen", "Deel de structuren in: tussen de longholten of niet.", [["binnen", "In het mediastinum"], ["buiten", "Niet in het mediastinum"]], [["cor", "[[Hart|Cor]]", "binnen"], ["oesophagus", "[[Slokdarm|Oesophagus]]", "binnen"], ["thymus", "[[Zwezerik|Thymus]]", "binnen"], ["longkwab", "[[Longkwab|Lobus pulmonis]]", "buiten"], ["lien", "[[Milt|Lien]]", "buiten"]], "De longen liggen ernaast, in hun eigen pleuraholten. Buikorganen liggen onder het middenrif."),
    ], "Hart, slokdarm en zwezerik liggen in het mediastinum. De longen liggen ernaast.", { limitation: DOORSNEDE }),

    noem("diaphragma", "Een koepelvormige spierplaat tussen borst- en buikholte en de belangrijkste spier bij rustige inademing.",
      kies("beweging", "Wat doet de koepel bij het aanspannen?", "Hij vlakt af en daalt", [["Hij wordt boller en stijgt", "Dat gebeurt bij ontspannen."], ["Hij blijft op dezelfde hoogte", "De hoogte verandert bij elke ademhaling."]]),
      "[[Het middenrif|Diaphragma]] daalt bij aanspannen. De borstholte wordt groter en lucht stroomt naar binnen."),
    maak("organen.diaphragma", 2, "05", "Beschreven lengtedoorsnede door de rechterhelft van de romp.", [
      rijg("volgorde", "Zet de structuren in volgorde, van boven naar beneden.", [["long", "[[Rechterlong|Pulmo dexter]]"], ["diaphragma", "[[Middenrif|Diaphragma]]"], ["hepar", "[[Lever|Hepar]]"], ["flexuur", "Rechterbocht van [[de dikke darm|colon]]"]], "De spierplaat scheidt de borstholte van de buikholte. De lever ligt er direct onder."),
    ], "Rechts ligt [[het middenrif|diaphragma]] tussen de rechterlong en de lever.", { limitation: DOORSNEDE }),

    noem("uterus", "Een peervormig orgaan met een dikke spierwand in het vrouwelijke bekken. Een bevruchte eicel nestelt zich hier in.",
      kies("ligging", "Welk orgaan ligt er direct vóór?", "[[De urineblaas|Vesica urinaria]]", [["[[De endeldarm|Rectum]]", "Dit orgaan ligt er juist achter."], ["[[De blindedarm|Caecum]]", "Dit darmdeel ligt rechtsonder in de buik."]]),
      "[[De baarmoeder|Uterus]] ligt tussen de blaas en de endeldarm en helt meestal naar voren over de blaas."),
    maak("organen.uterus", 2, "05", "Beschreven lengtedoorsnede door het midden van een vrouwelijk bekken.", [
      rijg("volgorde", "Zet de structuren in volgorde, van voren naar achteren.", [["symfyse", "[[Schaamvoeg|Symphysis pubica]]"], ["blaas", "[[Urineblaas|Vesica urinaria]]"], ["uterus", "[[Baarmoeder|Uterus]]"], ["rectum", "[[Endeldarm|Rectum]]"], ["sacrum", "[[Heiligbeen|Os sacrum]]"]], "Urinewegen liggen vooraan, het darmkanaal achteraan en de voortplantingsorganen ertussen."),
    ], "Van voren naar achteren liggen de schaamvoeg, de blaas, [[de baarmoeder|uterus]], de endeldarm en het heiligbeen.", { limitation: DOORSNEDE }),

    noem("ovarium", "Een gepaard, amandelvormig orgaan naast de baarmoeder. Hier rijpen eicellen en worden oestrogeen en progesteron gemaakt.",
      kies("ligging", "Waar ligt dit orgaan meestal?", "Tegen de zijwand van het kleine bekken", [["Tegen de achterkant van [[de nier|ren]]", "Bij de afdaling in de ontwikkeling komt dit orgaan in het bekken terecht."], ["Tussen blaas en schaamvoeg", "Daar ligt een ruimte met los bindweefsel."]]),
      "[[De eierstok|Ovarium]] ligt tegen de zijwand van het kleine bekken, bij het vrije uiteinde van de eileider."),
    maak("organen.ovarium", 2, "05", "Je volgt twee bindweefselbanden in een beschreven bekkendoorsnede. Beide zitten vast aan het orgaan waarin eicellen rijpen.", [
      indeel("banden", "Leg elke band bij wat erbij hoort.", [["uterus", "Verbindt met de baarmoeder"], ["vaten", "Bevat de bloedvaten die van hoog in de buik komen"]], [["proprium", "[[Eigen eierstokband|Ligamentum ovarii proprium]]", "uterus"], ["suspensorium", "[[Ophangband van de eierstok|Ligamentum suspensorium ovarii]]", "vaten"]], "De ene band loopt naar de baarmoeder, de andere naar de bekkenwand."),
      kies("bron", "Uit welk vat ontspringt de slagader in de tweede band?", "[[De buikaorta|Aorta abdominalis]]", [["[[De dijslagader|Arteria femoralis]]", "Dit vat verzorgt vooral het been."], ["[[De bovenste darmslagader|Arteria mesenterica superior]]", "Dit vat verzorgt vooral de darm."]]),
    ], "Het ligamentum suspensorium bevat de vaten van [[de eierstok|ovarium]]. De slagader komt uit de buikaorta, omdat het orgaan hoog in de buik is aangelegd.", { limitation: DOORSNEDE, difficulty: 3 }),

    noem("tuba-uterina", "Een gepaarde buis met franjes aan het vrije uiteinde, die een eicel naar de baarmoeder brengt.",
      kies("bevruchting", "In welk deel vindt de bevruchting meestal plaats?", "[[Het wijde middendeel|Ampulla]]", [["[[Het nauwe deel bij de baarmoeder|Isthmus]]", "Dit deel ligt na de plek van bevruchting."], ["Het deel in de baarmoederwand", "Dit is het laatste, korte stuk."]]),
      "[[De eileider|Tuba uterina]] vangt met de franjes de eicel op. Bevruchting vindt meestal plaats in de ampulla."),
    maak("organen.tuba-uterina", 2, "05", "In een beschreven doorsnede volg je een eicel vanaf de eierstok naar de baarmoeder.", [
      rijg("volgorde", "Zet de delen in de volgorde waarin de eicel ze passeert.", [["infundibulum", "Trechter met franjes"], ["ampulla", "Wijd middendeel"], ["isthmus", "Nauw deel"], ["uterien", "Deel in de baarmoederwand"]], "De buis begint wijd bij de eierstok en wordt nauwer richting baarmoeder."),
    ], "De eicel gaat door infundibulum, ampulla, isthmus en pars uterina van [[de eileider|tuba uterina]].", { limitation: DOORSNEDE }),

    noem("excavatio-rectouterina", "Bij een vrouw vormt het buikvlies een plooi naar beneden tussen de baarmoeder en de endeldarm.",
      kies("diepte", "Waarom verzamelt vrij vocht zich hier vaak als iemand staat?", "Het is het laagste punt van de buikvliesholte", [["Het is de enige opening van de buikvliesholte", "Deze ruimte is aan de onderkant gesloten."], ["Het buikvlies ontbreekt hier", "Het buikvlies bekleedt deze plooi juist."]]),
      "[[De holte van Douglas|Excavatio rectouterina]] is bij een staande vrouw het laagste punt van de buikvliesholte."),
    maak("organen.excavatio-rectouterina", 2, "05", "Beschreven lengtedoorsnede door een vrouwelijk bekken. Het buikvlies loopt van de voorste buikwand naar achteren over de organen.", [
      rijg("volgorde", "Zet in volgorde wat het buikvlies van voren naar achteren volgt.", [["blaas", "Dak van [[de urineblaas|vesica urinaria]]"], ["vesicouterina", "Plooi tussen blaas en baarmoeder"], ["uterus", "[[Baarmoeder|Uterus]]"], ["rectouterina", "Plooi tussen baarmoeder en endeldarm"], ["rectum", "Voorkant van [[de endeldarm|rectum]]"]], "Volg het buikvlies orgaan voor orgaan. Tussen twee organen ligt telkens een plooi."),
      kies("diepste", "Welke van de twee plooien reikt het laagst?", "De achterste", [["De voorste", "Deze plooi eindigt hoger."], ["Beide even laag", "Er is een duidelijk hoogteverschil."]]),
    ], "De achterste plooi, [[de holte van Douglas|excavatio rectouterina]], reikt het laagst.", { limitation: DOORSNEDE, difficulty: 3 }),

    noem("prostata", "Een klier bij de man, direct onder de blaas. De plasbuis loopt erdoorheen.",
      kies("ligging", "Via welk orgaan kun je de achterkant van deze klier voelen?", "[[De endeldarm|Rectum]]", [["[[De urineblaas|Vesica urinaria]]", "Dit orgaan ligt erboven en is zo niet te bereiken."], ["[[De blindedarm|Caecum]]", "Dit darmdeel ligt te hoog en aan de rechterkant."]]),
      "[[De prostaat|Prostata]] ligt onder de blaas en vóór de endeldarm, en omgeeft het eerste deel van de plasbuis."),
    maak("organen.prostata", 2, "05", "Beschreven lengtedoorsnede door het midden van een mannelijk bekken. Volg de weg van de urine.", [
      rijg("volgorde", "Zet de delen in volgorde, van boven naar beneden.", [["blaas", "[[Urineblaas|Vesica urinaria]]"], ["prostata", "Deel van de plasbuis in [[de prostaat|prostata]]"], ["bekkenbodem", "Deel van de plasbuis door de bekkenbodem"], ["penis", "Deel van de plasbuis in het zwellichaam"]], "De klier ligt direct onder de blaas en boven de bekkenbodem."),
    ], "[[De prostaat|Prostata]] ligt tussen de blaas en de bekkenbodem.", { limitation: DOORSNEDE }),

    maak("organen.ligging-nieren", 1, "05", "Vergelijk de hoogte van beide nieren op het achteraanzicht.", [
      kies("orientatie", "Eerst oriënteren. Waar ligt in een achteraanzicht de rechterkant van de persoon?", "Rechts in beeld", [["Links in beeld", "Dat geldt voor een vooraanzicht."], ["In het midden", "In het midden ligt de wervelkolom."]]),
      wijs("aanwijzen", "Wijs de laagst gelegen nier aan.", "buik.achter", ["o.ren.R"]),
      kies("reden", "Welk orgaan neemt aan die kant boven de nier veel ruimte in?", "[[De lever|Hepar]]", [["[[De milt|Lien]]", "Dit orgaan ligt aan de andere kant."], ["[[De maag|Gaster]]", "Dit orgaan ligt vooral links."]]),
    ], "[[De rechternier|Ren dexter]] ligt meestal iets lager dan de linker, onder de grote rechter leverkwab.", { limitation: "Er is nog geen gecontroleerde doorsnede. Je vergelijkt daarom links en rechts op een achteraanzicht." }),
    maak("organen.ligging-nieren", 2, "01", "De bovenpool van de ene nier ligt meestal ter hoogte van rib 11. De andere nier ligt iets lager.", [
      kies("zijde", "Welke nier ligt meestal lager?", "[[De rechternier|Ren dexter]]", [["[[De linkernier|Ren sinister]]", "Boven deze nier ligt de kleinere milt."], ["De nier aan de kant van het hart", "Het hart ligt boven het middenrif en bepaalt dit verschil niet."]]),
      typ("orgaan", "Typ de naam van het grote buikorgaan dat daar boven de nier ligt.", ["lever", "hepar", "de lever"], "Zoek het grootste orgaan direct onder het middenrif."),
    ], "Rechts ligt [[de lever|hepar]] boven de nier. De rechternier ligt daardoor meestal iets lager."),

    maak("organen.ligging-nierpoort", 1, "05", "Beschreven dwarsdoorsnede door de nierpoort.", [
      rijg("volgorde", "Zet de structuren in volgorde, van voren naar achteren.", [["vena", "[[Nierader|Vena renalis]]"], ["arteria", "[[Nierslagader|Arteria renalis]]"], ["pelvis", "[[Nierbekken|Pelvis renalis]]"]], "De ader ligt vooraan en de urineafvoer achteraan."),
    ], "In [[de nierpoort|hilum renale]] liggen van voren naar achteren de ader, de slagader en het nierbekken.", { limitation: DOORSNEDE }),
    maak("organen.ligging-nierpoort", 2, "01", "In de nierpoort ligt een vat achter de ader en vóór het nierbekken.", [
      typ("naam", "Typ de naam van dit vat.", ["nierslagader", "arteria renalis", "a. renalis", "renale arterie", "nierarterie"], "De ader is al genoemd. Bedenk welk vat bloed naar het orgaan brengt."),
      kies("herkomst", "Waaruit ontspringt dit vat?", "[[De buikaorta|Aorta abdominalis]]", [["[[De onderste holle ader|Vena cava inferior]]", "Hierin mondt de ader uit."], ["[[De leverslagader|Arteria hepatica]]", "Dit vat verzorgt de lever."]]),
    ], "[[De nierslagader|Arteria renalis]] ligt tussen de ader en het nierbekken en ontspringt uit de buikaorta."),

    maak("organen.ligging-milt-ribben", 1, "05", "Het gemarkeerde orgaan ligt tegen de borstwand. Vergelijk dit vooraanzicht met het achteraanzicht.", [
      wijs("aanwijzen", "Wijs hetzelfde orgaan aan op het achteraanzicht.", "buik.achter", ["o.lien"]),
      kies("ribben", "Welke ribben liggen eroverheen?", "Rib 9 tot en met 11", [["Rib 1 tot en met 3", "Deze ribben liggen over de longtop."], ["Rib 4 tot en met 6", "Deze ribben liggen hoger, over long en hart."]]),
    ], "[[De milt|Lien]] ligt links achter onder rib 9 tot en met 11, met de lengteas ongeveer langs rib 10.", { mediaId: "buik.diep", highlight: ["o.lien"], limitation: "Er is nog geen gecontroleerde doorsnede. Je vergelijkt daarom twee aanzichten." }),
    maak("organen.ligging-milt-ribben", 2, "01", "Iemand breekt links achter rib 10. Een kwetsbaar, goed doorbloed buikorgaan ligt daar direct onder.", [
      typ("naam", "Typ de naam van dit orgaan.", ["milt", "lien", "splen", "de milt"], "Zoek een orgaan links achter in de bovenbuik, hoger dan de nier."),
      kies("tussenlaag", "Welke spierplaat ligt tussen dit orgaan en de onderste ribben?", "[[Het middenrif|Diaphragma]]", [["[[De rechte buikspier|Musculus rectus abdominis]]", "Deze spier ligt aan de voorkant."], ["[[De grote lendenspier|Musculus psoas major]]", "Deze spier ligt naast de lendenwervels."]]),
    ], "[[De milt|Lien]] ligt onder rib 9 tot en met 11 links, met het middenrif ertussen."),

    maak("organen.ligging-middenrif", 1, "05", "Drie doorgangen in het middenrif liggen op verschillende wervelhoogten.", [
      indeel("hoogte", "Leg elke structuur op de juiste hoogte.", [["T8", "T8"], ["T10", "T10"], ["T12", "T12"]], [["cava", "[[Onderste holle ader|Vena cava inferior]]", "T8"], ["oesophagus", "[[Slokdarm|Oesophagus]]", "T10"], ["aorta", "Aorta", "T12"]], "De ader gaat het hoogst door het middenrif, de grote slagader het laagst."),
    ], "De onderste holle ader passeert bij T8, de slokdarm bij T10 en de aorta bij T12.", { limitation: DOORSNEDE }),
    maak("organen.ligging-middenrif", 2, "01", "Je daalt in gedachten langs de doorgangen in [[het middenrif|diaphragma]].", [
      rijg("volgorde", "Zet de doorgangen in volgorde, van boven naar beneden.", [["cava", "Doorgang van [[de onderste holle ader|vena cava inferior]]"], ["oesophagus", "Doorgang van [[de slokdarm|oesophagus]]"], ["aorta", "Doorgang van de aorta"]], "De doorgang van de ader ligt in het peesblad, het hoogste deel."),
      kies("zenuw", "Welke zenuw gaat samen met de voedselweg door het middenrif?", "[[De zwervende zenuw|Nervus vagus]]", [["[[De grote beenzenuw|Nervus ischiadicus]]", "Deze zenuw loopt door de bil naar het been."], ["[[De middelste armzenuw|Nervus medianus]]", "Deze zenuw loopt door de arm."]]),
    ], "Van hoog naar laag: holle ader, slokdarm, aorta. De takken van de nervus vagus lopen met de slokdarm mee."),

    maak("organen.ligging-urineleider", 1, "05", "Beschreven doorsnede naast de baarmoederhals. Een buis en een slagader kruisen elkaar.", [
      kies("kruising", "Hoe kruisen ze elkaar?", "[[De urineleider|Ureter]] loopt onder [[de baarmoederslagader|arteria uterina]] door", [["[[De urineleider|Ureter]] loopt boven [[de baarmoederslagader|arteria uterina]] langs", "Het is andersom."], ["Ze lopen naast elkaar en kruisen niet", "Ze kruisen elkaar kort voor de blaas."]]),
      kies("belang", "Waarom is dit bij een baarmoederoperatie belangrijk?", "De urineleider kan bij het afbinden van de slagader worden beschadigd", [["De blaas krijgt dan geen bloed meer", "De blaas heeft ook andere slagaders."], ["De eierstok verliest dan al zijn bloedtoevoer", "De eierstok krijgt ook bloed uit de buikaorta."]]),
    ], "[[De urineleider|Ureter]] loopt vlak naast de baarmoederhals onder [[de baarmoederslagader|arteria uterina]] door.", { limitation: DOORSNEDE }),
    maak("organen.ligging-urineleider", 2, "01", "Kort voor de blaas kruist een slagader over de urineleider heen, naast de baarmoederhals.", [
      typ("naam", "Typ de naam van deze slagader.", ["arteria uterina", "a. uterina", "baarmoederslagader", "uteriene arterie"], "De slagader verzorgt het orgaan waar hij naast loopt."),
    ], "[[De baarmoederslagader|Arteria uterina]] loopt boven de urineleider langs naar de baarmoeder."),

    ...([
      [1, "05", "Beschreven dwarsdoorsnede door de bovenbuik.", [["gaster", "[[Maag|Gaster]]", "binnen"], ["lien", "[[Milt|Lien]]", "binnen"], ["ren", "[[Nier|Ren]]", "achter"], ["suprarenalis", "[[Bijnier|Glandula suprarenalis]]", "achter"], ["pancreaskop", "Kop van [[de alvleesklier|pancreas]]", "achter"]]],
      [2, "01", "Bij een operatie via de rug kan een chirurg sommige organen bereiken zonder de buikvliesholte te openen.", [["ascendens", "[[Opstijgende deel van de dikke darm|Colon ascendens]]", "achter"], ["transversum", "[[Dwarse deel van de dikke darm|Colon transversum]]", "binnen"], ["ileum", "[[Kronkeldarm|Ileum]]", "binnen"], ["ureter", "[[Urineleider|Ureter]]", "achter"], ["aorta", "[[Buikaorta|Aorta abdominalis]]", "achter"]]],
    ] as [number, "01" | "05", string, [string, string, string][]][]).map(([nr, mode, stem, items]) =>
      maak("organen.ligging-buikvlies", nr, mode, stem, [indeel("indelen", "Deel elke structuur in.", [["binnen", "Binnen de buikvliesholte"], ["achter", "Achter het buikvlies"]], items, "Organen aan een ophangband liggen binnen de buikvliesholte. Structuren tegen de achterwand liggen erachter.")],
        "Nieren, bijnieren, urineleiders, de aorta, de alvleesklierkop en het opstijgende en dalende colon liggen achter [[het buikvlies|peritoneum]].", mode === "05" ? { limitation: DOORSNEDE } : {})),
  ];
}
