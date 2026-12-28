import type { RouteDefinition, RouteNode } from "../routes";
import type { DataTable } from "../types";
import { choice, classify, hotspot, multi, nodes, order, task } from "./build";

const COURSE = ["begin", "beloop", "nu"];
const LAB = ["crp", "leukocyten", "hemoglobine", "natrium", "kreatinine"];

const labTable: DataTable = {
  title: "Fictieve uitslagen van Ties",
  columns: ["Bepaling", "Uitslag", "Referentie-interval in deze casus", "Eenheid"],
  rows: [
    { id: "hb", cells: ["Hemoglobine", "{{hemoglobine}}", "8,5 tot 11,0", "mmol/L"] },
    { id: "crp", cells: ["CRP", "{{crp}}", "0 tot 10", "mg/L"] },
    { id: "na", cells: ["Natrium", "{{natrium}}", "135 tot 145", "mmol/L"] },
    { id: "leu", cells: ["Leukocyten", "{{leukocyten}}", "4,0 tot 10,0", "× 10⁹/L"] },
    { id: "kreat", cells: ["Kreatinine", "{{kreatinine}}", "60 tot 110", "µmol/L"] },
  ],
  note: "De intervallen gelden alleen voor deze casus. In het echt gebruik je die van het laboratorium dat de bepaling deed.",
};

/** Laboratorium en beeldvorming mogen in beide volgordes; doelen en opdrachten zijn gelijk. */
const lab = (id: string, next: string): RouteNode => ({
  id, kind: "opdracht", buildingId: "lab", objectiveId: "b5", title: "Een tabel vol getallen", practiceLabel: "Uitslagen wegen",
  scene: "In het Klinisch laboratorium krijg je de uitslagen die je hebt opgevraagd. Niet elke regel helpt bij jouw vraag.",
  task: task("Je vraag aan het laboratorium was: past de uitslag bij een ontstekingsreactie?", [
    multi("regels", "Kies de twee bepalingen die bij deze vraag horen.", { hb: "Hemoglobine", crp: "CRP", na: "Natrium", leu: "Leukocyten", kreat: "Kreatinine" }, ["crp", "leu"], {
      hb: "Hemoglobine zegt iets over het zuurstoftransport in het bloed, niet rechtstreeks over een ontstekingsreactie.", na: "Natrium zegt vooral iets over de waterhuishouding.", kreat: "Kreatinine gebruik je om de nierfunctie in te schatten.",
      "mist:leu": "Ook het aantal witte bloedcellen hoort bij deze vraag.", "mist:crp": "Ook dit ontstekingseiwit hoort bij deze vraag.",
    }),
    choice("gewicht", "Wat kun je met deze uitslagen?", {
      a: "Het CRP wijst aan welk orgaan de klacht veroorzaakt.", b: "Ze wegen mee, maar bewijzen of weerleggen op zichzelf geen verklaring.", c: "Met deze uitslagen hoef je het verhaal en het onderzoek niet meer mee te wegen.",
    }, ["b"], { a: "CRP kan stijgen bij ontsteking op veel plaatsen. Het noemt geen orgaan.", c: "Dezelfde getallen betekenen iets anders bij een ander verhaal. Je hebt alle gegevens samen nodig." }),
  ], "CRP en leukocyten kunnen bij een ontstekingsreactie passen. Ze noemen geen orgaan en geen oorzaak, dus je leest ze samen met het verhaal en het onderzoek.", { table: labTable, hint: "Zoek een ontstekingseiwit en een celsoort van de afweer." }),
  replyRight: "Dus zo'n getal is één stukje van het geheel.", replyWrong: "Weet je het dan zeker, met alleen dat ene getal?",
  remediation: {
    text: "Een uitslag verandert hoe waarschijnlijk een verklaring is, maar beslist zelden alleen. Ook het tijdstip telt: ontstekingswaarden hebben tijd nodig om te stijgen.",
    task: task("Bij een andere fictieve persoon is kort na het begin van een klacht bloed afgenomen. Het CRP ligt binnen het interval.", [
      choice("grens", "Wat mag je daaruit opmaken?", { a: "Er is zeker geen ontsteking.", b: "De bepaling is mislukt.", c: "De waarde kan nog gaan stijgen, dus een ontsteking is niet uitgesloten." }, ["c"], { a: "Vroeg in het beloop kan deze waarde nog laag zijn.", b: "Een waarde binnen het interval is geen teken van een mislukte bepaling." }),
    ], "CRP stijgt pas uren na het begin van een ontstekingsreactie. Een vroege lage waarde geeft dus beperkte zekerheid."),
  },
  next,
});

const imaging = (id: string, next: string): RouteNode => ({
  id, kind: "opdracht", buildingId: "beeld", objectiveId: "b6", title: "Wat laat dit zien?", practiceLabel: "Grenzen van een beeld", critical: true,
  scene: "In het Beeldvormingscentrum ligt het verslag van een fictieve echo. Er is geen gecontroleerde opname bij deze casus, dus je werkt met de tekst van het verslag.",
  task: task("Beoordeel of het beschikbare beeldonderzoek de vraag over de [[appendix|appendix vermiformis]] beantwoordt.", [
    choice("oordeel", "Kies het oordeel dat bij het verslag past.", { a: "De appendix is normaal.", b: "Het beschikbare beeld is onvoldoende om iets over de appendix te zeggen.", c: "De appendix is ontstoken." }, ["b"],
      { a: "In het verslag staat dat de appendix niet herkenbaar in beeld is. Dan kun je hem ook niet normaal noemen.", c: "Daarvoor geeft het verslag geen bevinding. De appendix is niet beoordeeld." }, { critical: true }),
    multi("motivering", "Kies de twee redenen die je oordeel dragen.", {
      a: "Het deel waar de vraag over gaat, is niet in beeld gekomen.", b: "Een echo is nooit bruikbaar bij buikklachten.", c: "Niet gezien is iets anders dan gezien en normaal bevonden.", d: "De bloeduitslagen maken beeldonderzoek altijd overbodig.",
    }, ["a", "c"], { b: "Een echo kan veel laten zien. In dit verslag ontbreekt alleen het deel dat je nodig hebt.", d: "Bloeduitslagen tonen geen ligging of vorm. Ze vervangen een beeld niet." }),
  ], "Het verslag beschrijft wel de darm, maar de appendix is niet herkenbaar in beeld gekomen. De vraag blijft dus open, en dat schrijf je zo op.", { context: "Fictief verslag van een echo van de buik: {{echo}}", hint: "Zoek in het verslag de zin over het orgaan waar je vraag over gaat." }),
  replyRight: "Eerlijk dat je zegt dat je het nog niet weet.", replyWrong: "Maar er staat toch dat ze het niet konden zien?",
  remediation: {
    text: "Lees een verslag in twee lagen. Eerst: wat is beoordeeld? Daarna: wat is erover gezegd? Over een deel dat niet beoordeeld is, kun je geen conclusie trekken.",
    task: task("Een ander fictief verslag zegt: \"De lever is normaal van vorm. De alvleesklier is door darmgas niet te beoordelen.\"", [
      classify("uitspraken", "Verdeel de uitspraken.", { wel: "Volgt uit dit verslag", niet: "Volgt niet uit dit verslag" }, { a: ["De alvleesklier is normaal.", "niet"], b: ["De vorm van de lever is beoordeeld.", "wel"], c: ["Over de alvleesklier is nog niets bekend.", "wel"] }, { a: "Niet te beoordelen is iets anders dan normaal.", b: "De lever wordt in het verslag beschreven.", c: "Het verslag noemt dit deel niet te beoordelen." }),
    ], "Alleen over een beoordeeld deel kun je iets concluderen."),
  },
  next,
});

const all: RouteNode[] = [
  {
    id: "start", kind: "gesprek", buildingId: "gesprek", title: "De eerste vraag",
    scene: "Ties gaat zitten in de Spreekkamer. \"Het begon ergens anders,\" zegt hij, en hij legt een hand op zijn buik. Je bepaalt zelf wat je eerst wilt weten.",
    choices: [
      { id: "a", label: "Kun je vertellen hoe het begon en wat er daarna veranderde?", next: "tijdlijn", reply: "Dan begin ik bij gisteravond.", reveals: COURSE },
      { id: "b", label: "Waar voelde je het als eerste?", next: "na-begin", reply: "Daar kan ik je precies over vertellen.", reveals: ["begin"] },
      { id: "c", label: "Waar zit de pijn op dit moment?", next: "na-nu", reply: "Dat kan ik aanwijzen.", reveals: ["nu"] },
    ],
  },
  {
    id: "na-begin", kind: "gesprek", buildingId: "gesprek", title: "Er mist nog iets",
    scene: "\"Het begon {{begin}},\" zegt Ties. \"Maar daar zit het nu niet meer. Wil je ook weten hoe het verderging?\"",
    choices: [
      { id: "a", label: "Ja, vertel hoe het daarna veranderde en waar het nu zit.", next: "tijdlijn", reply: "Goed, stap voor stap.", reveals: COURSE },
      { id: "b", label: "Ja, wijs aan waar het nu zit en vertel hoe het daar kwam.", next: "tijdlijn", reply: "Goed, ik wijs het aan.", reveals: COURSE },
    ],
  },
  {
    id: "na-nu", kind: "gesprek", buildingId: "gesprek", title: "Een vraag terug",
    scene: "\"Nu zit het {{nu}},\" zegt Ties. \"Maar ik zei net dat het ergens anders begon. Wil je dat niet weten?\"",
    choices: [
      { id: "a", label: "Jawel. Waar begon het, en hoe is het verlopen?", next: "tijdlijn", reply: "Dan begin ik bij gisteravond.", reveals: COURSE },
      { id: "b", label: "Goed dat je het zegt. Neem me mee vanaf het eerste moment.", next: "tijdlijn", reply: "Dan begin ik bij gisteravond.", reveals: COURSE },
    ],
  },
  {
    id: "tijdlijn", kind: "opdracht", buildingId: "gesprek", objectiveId: "b1", title: "Het verhaal op een lijn", practiceLabel: "Verhaal ordenen",
    scene: "Ties vertelt: \"{{beloop}}\" Je maakt een tijdlijn en controleert of je hem goed begrepen hebt.",
    task: task("Leg vast wat Ties heeft verteld en houd dat los van wat jij vermoedt.", [
      order("lijn", "Zet de gebeurtenissen op volgorde.", { a: "De pijn zit {{nu}}.", b: "De pijn verandert van plaats.", c: "De pijn begint {{begin}}." }, [["c", "b"], ["b", "a"]], { "c>b": "Luister naar het begin: Ties voelde het eerst op een andere plek.", "b>a": "De huidige plek is het eindpunt van de verandering." }),
      classify("soort", "Wat voor soort informatie is het?", { verteld: "Door Ties verteld", vermoed: "Een vermoeden van jou", vast: "Vastgesteld bij onderzoek" }, { a: ["De pijn begon {{begin}}.", "verteld"], b: ["De klacht komt uit de darm.", "vermoed"], c: ["De pijn zit nu {{nu}}.", "verteld"] },
        { a: "Dit zijn de woorden van Ties zelf.", b: "Dit heeft niemand verteld of gemeten. Het is een mogelijke verklaring.", c: "Ties wijst dit aan. Er is nog niets onderzocht." }),
    ], "Een tijdlijn heeft een begin, een verandering en een eindpunt. In deze fase is er alleen een verhaal; er is nog niets vastgesteld.", { hint: "Begin bij het eerste moment dat Ties iets voelde." }),
    replyRight: "Ja, zo is het gegaan.", replyWrong: "Bijna. Zullen we het nog eens langslopen?",
    remediation: {
      text: "Vraag bij een klacht die verandert naar drie momenten: het begin, de verandering en nu. Schrijf op wat de ander zegt, en zet jouw gedachten daarover apart.",
      task: task("Een andere fictieve persoon zegt: \"Ik kreeg hoofdpijn na het hardlopen en nu zit het in mijn nek.\"", [
        choice("vraag", "Welke vraag maakt de tijdlijn compleet?", { a: "Zit het nu in je nek?", b: "Wanneer en hoe ging het van je hoofd naar je nek?", c: "Is het een verrekte spier?" }, ["b"], { a: "Dat heeft deze persoon al verteld.", c: "Dit is een verklaring van jou, geen vraag naar het verloop." }),
      ], "Begin en eindpunt zijn bekend. De verandering ertussen ontbreekt nog."),
    },
    next: "plaats",
  },
  {
    id: "plaats", kind: "opdracht", buildingId: "organen", objectiveId: "b2", title: "Van woorden naar een plek", practiceLabel: "Gebieden van de buik",
    scene: "In de Orgaankas zet je het verhaal van Ties op een buikfiguur. Hij kijkt je aan. De pijn begon {{begin}} en zit nu {{nu}}.",
    task: task("Markeer de twee gebieden op de buik van Ties.", [
      hotspot("eerst", "Tik op het gebied waar de pijn begon.", "buik.huid", ["regio.umbilicalis"], { "regio.epigastrica": "Dit gebied ligt hoger, onder het borstbeen.", "regio.pubica": "Dit gebied ligt lager, boven het schaambeen.", "*": "Lees de scène nog eens en zoek het gebied dat Ties als eerste noemde." }),
      hotspot("nu", "Tik op het gebied waar de pijn nu zit.", "buik.huid", ["regio.inguinalis.R"], { "regio.inguinalis.L": "Dit is links van Ties. Hij kijkt je aan, dus zijn rechterkant staat links in beeld.", "regio.lumbalis.R": "De zijde klopt, maar dit gebied ligt hoger, naast de navel.", "regio.hypochondriaca.R": "De zijde klopt, maar dit gebied ligt onder de ribben.", "*": "Bepaal eerst de rechterkant van Ties en ga dan naar onder." }),
      choice("betekenis", "Wat weet je nu?", { a: "Een gebied, en nog niet welk orgaan de pijn veroorzaakt.", b: "Het orgaan, want onder elk gebied ligt er precies één.", c: "Niets, want een plek is nooit informatief." }, ["a"], { b: "Onder een gebied liggen meerdere organen, en pijn kan ook elders gevoeld worden.", c: "De plek helpt wel bij het bedenken van verklaringen." }),
    ], "De buikwand is verdeeld in gebieden. Een gebied zegt waar iets gevoeld wordt. Welk orgaan erbij hoort, is een aparte stap.", { hint: "In vooraanzicht staat rechts van Ties links in beeld." }),
    replyRight: "Ja, precies daar.", replyWrong: "Is dat mijn rechts of jouw rechts?",
    remediation: {
      text: "Bepaal eerst de zijde. Ties kijkt je aan, dus jullie links en rechts zijn gespiegeld. Verdeel de buik daarna in drie rijen: onder de ribben, ter hoogte van de navel en onderin.",
      task: task("Oefen de indeling met een ander gebied.", [
        choice("zijde", "Aan welke kant van het beeld ligt de linkerkant van Ties?", { a: "Links in beeld", b: "Rechts in beeld" }, ["b"], { a: "Ties kijkt je aan. Zijn linkerkant staat dan rechts in beeld." }),
        hotspot("links", "Tik op het gebied links boven bij Ties, onder zijn ribben.", "buik.huid", ["regio.hypochondriaca.L"], { "regio.hypochondriaca.R": "Dit is rechts van Ties.", "*": "Kies de bovenste rij en daarna de linkerkant van Ties." }),
        classify("soort", "Is het een gebied of een orgaan?", { gebied: "Gebied op de buikwand", orgaan: "Orgaan in de buik" }, { a: ["[[Navelstreek|Regio umbilicalis]]", "gebied"], b: ["[[Dunne darm|Intestinum tenue]]", "orgaan"], c: ["[[Rechterlies|Regio inguinalis dextra]]", "gebied"] }, { a: "Dit is een plek aan de buitenkant.", b: "Dit ligt in de buikholte.", c: "Dit is een plek aan de buitenkant." }),
      ], "Eerst de zijde, dan de rij. Een gebied is een plek op de buikwand, geen orgaan."),
    },
    next: "verklaring",
  },
  {
    id: "verklaring", kind: "opdracht", buildingId: "darm", objectiveId: "b3", title: "Hoe kan pijn verhuizen?", practiceLabel: "Pijnverloop verklaren",
    scene: "In de Spijsverteringshal vraagt Ties: \"Kan pijn echt verhuizen, of verbeeld ik het me?\" Je legt twee soorten pijn naast elkaar.",
    task: task("Vergelijk twee manieren waarop buikpijn kan ontstaan.", [
      classify("pijn", "Leg elke beschrijving bij de structuur die geprikkeld wordt.", { orgaan: "Het orgaan zelf, via de zenuwen van het orgaan", wand: "Het vlies aan de buikwand ([[wandvlies|peritoneum parietale]])" }, { a: ["Scherp en met één vinger aan te wijzen", "wand"], b: ["Vaag en rond het midden van de buik", "orgaan"], c: ["Erger bij hoesten en bewegen", "wand"] },
        { a: "Het wandvlies heeft zenuwen die de plaats nauwkeurig doorgeven.", b: "Zenuwen van organen geven de plaats onnauwkeurig door.", c: "Bij hoesten beweegt de buikwand, en daarmee het wandvlies." }),
      choice("verloop", "Welke uitleg kan een verandering van plaats beschrijven?", { a: "Het orgaan is zelf door de buik verschoven.", b: "De pijn zit in de huid en trekt daar langs.", c: "Eerst wordt een orgaan geprikkeld, later ook het wandvlies ernaast." }, ["c"], { a: "De plaats van de pijn verandert doordat andere zenuwen meedoen, niet doordat een orgaan verhuist.", b: "Pijn in de huid is vanaf het begin goed aan te wijzen." }),
    ], "Prikkeling van een darmdeel voel je vaak vaag in het midden. Doet het wandvlies mee, dan wordt de pijn scherper en beter aan te wijzen. Dit is een mogelijke uitleg, nog geen bewijs voor een oorzaak.", { hint: "Welke van de twee geeft de plaats het nauwkeurigst door?" }),
    replyRight: "Dus ik verbeeld het me niet.", replyWrong: "Verschuift er dan echt iets in mijn buik?",
    remediation: {
      text: "Volg het schema en zoek de ontbrekende stap: een orgaan wordt geprikkeld → vage pijn in het midden → [ontbrekende stap] → scherpe pijn op één plek.",
      task: task("Vul het schema aan.", [
        choice("stap", "Welke stap ontbreekt?", { a: "Het orgaan wordt weer normaal.", b: "De prikkeling bereikt het vlies aan de binnenkant van de buikwand.", c: "De maag maakt meer zuur." }, ["b"], { a: "Dan zou je verwachten dat de pijn afneemt.", c: "Dat verklaart niet waarom de pijn op één plek scherp wordt." }),
      ], "Het wandvlies geeft de plaats nauwkeurig door. Daardoor voel je de pijn dan op één plek."),
    },
    next: "rangorde",
  },
  {
    id: "rangorde", kind: "opdracht", buildingId: "reden", objectiveId: "b4", title: "Meer dan één verklaring", practiceLabel: "Onderscheidend gegeven kiezen",
    scene: "In het Diagnosehuis schrijf je op waar je aan denkt. Je eerste rangorde wordt vastgelegd en komt terug in de nabespreking. Er is geen foute rangorde en je keuze verandert niets aan wat er met Ties is.",
    task: task("Orden je verklaringen en kies daarna welk gegeven je nog mist.", [
      order("hypothesen", "Zet bovenaan wat jij nu het meest waarschijnlijk vindt.", { a: "Een darminfectie", b: "Een andere of nog onbekende oorzaak", c: "Een ontsteking van de appendix" }, [], {}, { reveal: "Je eerste rangorde ligt vast." }),
      choice("gegeven", "Welk gegeven helpt het meest om deze verklaringen uit elkaar te houden?", {
        a: "Nog een keer vragen waar de pijn begon.", b: "De bijkomende klachten en het onderzoek van de buik.", c: "Welke studie Ties doet.",
      }, ["b"], { a: "Dat weet je al. Herhalen geeft geen nieuw onderscheid.", c: "Het antwoord past even goed bij elke verklaring en maakt dus geen onderscheid." }),
    ], "Een gegeven is onderscheidend als het bij de ene verklaring vaker voorkomt dan bij de andere. Bijkomende klachten en lichamelijk onderzoek doen dat hier.", { hint: "Kies een gegeven dat bij elke verklaring een ander antwoord kan geven." }),
    replyRight: "Vraag maar, en je mag ook voelen.", replyWrong: "Dat had ik toch al verteld?",
    reveals: ["bijkomend", "onderzoek"],
    remediation: {
      text: "Vraag je bij elk gegeven af: zou het antwoord anders zijn als de andere verklaring klopt? Is het antwoord steeds hetzelfde, dan brengt het je niet verder.",
      task: task("Je twijfelt bij een fictieve persoon met keelpijn tussen een verkoudheid en overbelasting van de stem.", [
        choice("onderscheid", "Welk gegeven maakt het meeste onderscheid?", { a: "Of slikken vervelend is", b: "Of iemand ook een loopneus heeft en moet niezen", c: "Of iemand keelpijn heeft" }, ["b"], { a: "Dat kan bij beide voorkomen.", c: "Dat is de klacht zelf en geldt voor beide verklaringen." }),
      ], "Een loopneus en niezen passen bij een verkoudheid en niet bij een overbelaste stem."),
    },
    next: "opvragen",
  },
  {
    id: "opvragen", kind: "gesprek", buildingId: "reden", title: "Wat wil je hierna weten?",
    scene: "Ties vertelt: \"{{bijkomend}}\" Bij het onderzoek van de buik is vastgesteld: {{onderzoek}} Beide vervolgstappen zijn verdedigbaar en je krijgt ze allebei te zien.",
    choices: [
      { id: "a", label: "Eerst bloedonderzoek, om te zien of er tekenen van ontsteking zijn", next: "lab-1", reply: "Dat prikje overleef ik wel.", reveals: LAB },
      { id: "b", label: "Eerst beeldonderzoek, om te zien of de appendix te beoordelen is", next: "beeld-1", reply: "Goed, dan ga ik eerst daarheen.", reveals: ["echo"] },
    ],
  },
  lab("lab-1", "vraag-beeld"),
  {
    id: "vraag-beeld", kind: "gesprek", buildingId: "lab", title: "Door naar het beeld", scene: "De bloeduitslagen zijn gewogen. De vraag over de appendix staat nog open.",
    choices: [{ id: "a", label: "Het echoverslag opvragen", next: "beeld-2", reply: "Ik ben benieuwd.", reveals: ["echo"] }],
  },
  imaging("beeld-2", "overdracht"),
  imaging("beeld-1", "vraag-lab"),
  {
    id: "vraag-lab", kind: "gesprek", buildingId: "beeld", title: "Door naar het laboratorium", scene: "Het echoverslag is beoordeeld. De vraag of er tekenen van ontsteking zijn, staat nog open.",
    choices: [{ id: "a", label: "De bloeduitslagen opvragen", next: "lab-2", reply: "Dan wachten we daar nog even op.", reveals: LAB }],
  },
  lab("lab-2", "overdracht"),
  {
    id: "overdracht", kind: "opdracht", buildingId: "chir", objectiveId: "b7", title: "Overleg met de chirurg", practiceLabel: "Overdracht opbouwen", critical: true,
    scene: "In het Chirurgisch centrum heeft een collega twee minuten. Je draagt over wat je echt weet: het verhaal van Ties, het onderzoek, CRP {{crp}} mg/L, leukocyten {{leukocyten}} × 10⁹/L en het echoverslag.",
    task: task("Maak een korte overdracht waarin feiten, onzekerheid en vraag uit elkaar blijven.", [
      order("kaarten", "Orden de kernkaarten.", { a: "Onderzoek van de buik: {{onderzoek}}", b: "De pijn begon {{begin}} en zit nu {{nu}}.", c: "De echo geeft geen antwoord over de appendix.", d: "Ties, 22 jaar, met buikpijn sinds gisteravond." }, [["d", "b"], ["b", "a"], ["b", "c"]],
        { "d>b": "Begin met wie het is en waarvoor je belt.", "b>a": "Vertel eerst het verloop. Daarna krijgt het onderzoek betekenis.", "b>c": "Vertel eerst het verloop. Daarna wordt duidelijk waarom er een echo is gemaakt." }),
      choice("onzeker", "Benoem wat nog onzeker is.", { a: "Er is niets meer onzeker, want de echo liet niets zien.", b: "Of de appendix betrokken is, staat nog niet vast.", c: "Het is onzeker of Ties echt pijn heeft." }, ["b"], { a: "Niet gezien betekent hier niet beoordeeld. Die vraag staat nog open.", c: "Het verhaal van Ties is het uitgangspunt. Onzeker is de oorzaak, niet zijn ervaring." }, { critical: true }),
      choice("vraag", "Kies je vraag voor het overleg.", { a: "Wil je Ties met deze gegevens zelf beoordelen en meedenken over de volgende stap?", b: "Kun je bevestigen dat mijn eerste idee klopt?", c: "Zullen we opnieuw kijken hoe de klacht verloopt en dan samen het vervolg bepalen?", d: "Kun je dit overnemen? De rest lees je wel terug." }, ["a", "c"],
        { b: "Deze vraag stuurt aan op één antwoord. Laat ruimte voor een andere verklaring.", d: "Zonder duidelijke vraag weet je collega niet wat er nodig is." }),
    ], "Een goede overdracht begint bij de persoon en het verloop, geeft daarna de bevindingen en eindigt met wat onzeker is en wat je vraagt. Samen beoordelen en het beloop volgen zijn hier allebei passende vragen.", { hint: "Je collega wil eerst weten om wie het gaat." }),
    replyRight: "Je hebt eerlijk gezegd wat je nog niet weet.", replyWrong: "Klopt het dat jullie het nog niet zeker weten?",
    remediation: {
      text: "Gebruik een vaste opbouw: wie en waarom nu, wat is er gebeurd, wat is er gevonden, wat is onzeker en wat vraag je. Feiten en vermoedens krijgen elk hun eigen zin.",
      task: task("Je hoort drie zinnen uit een andere fictieve overdracht.", [
        classify("zinnen", "Verdeel de zinnen.", { feit: "Feit", onzeker: "Onzekerheid", vraag: "Vraag aan je collega" }, { a: ["Kun je vanmiddag meekijken?", "vraag"], b: ["De klacht bestaat sinds twee dagen.", "feit"], c: ["De oorzaak is nog niet gevonden.", "onzeker"] }, { a: "Hier vraag je iets.", b: "Dit is verteld en controleerbaar.", c: "Dit zegt wat je nog niet weet." }),
      ], "Je collega kan sneller helpen als feit, onzekerheid en vraag duidelijk te onderscheiden zijn."),
    },
    next: "einde",
  },
  { id: "einde", kind: "einde", buildingId: "plein", title: "Het overleg gaat verder", scene: "De collega neemt de overdracht over en bespreekt de volgende stap met Ties. Hij knikt en loopt mee." },
];

const steps = "Verhaal: voldoende voor een tijdlijn, omdat je zowel het begin als de huidige plek kent. Plaats: voldoende om gebieden aan te wijzen, onvoldoende om een orgaan te noemen. Pijnverloop: voldoende voor een mogelijke uitleg, geen bewijs voor een oorzaak. ";

export const belly: RouteDefinition = {
  routeId: "het-begon-ergens-anders", version: 2, title: "Het begon ergens anders", kind: "overleg", minutes: [15, 25], complaint: "Buikpijn die van plek veranderde", theme: "Buikpijn", level: 3,
  requiredBuildings: ["gesprek", "organen", "darm", "reden", "lab", "beeld", "chir"],
  patient: { name: "Ties", age: 22, opening: "Ik heb buikpijn, maar het begon ergens anders dan waar ik het nu voel." },
  objectives: [
    { id: "b1", label: "Verhaal ordenen" }, { id: "b2", label: "Gebied en orgaan onderscheiden" }, { id: "b3", label: "Pijnverloop verklaren" }, { id: "b4", label: "Onderscheidend gegeven kiezen" },
    { id: "b5", label: "Uitslagen wegen" }, { id: "b6", label: "Grenzen van een beeld benoemen" }, { id: "b7", label: "Overdracht met onzekerheid" },
  ],
  variants: [
    {
      variantId: "a",
      facts: {
        begin: "rond de navel", nu: "rechtsonder in de buik",
        beloop: "Gisteravond begon het vaag rond mijn navel. Vannacht verschoof het naar rechtsonder en nu kan ik de plek precies aanwijzen.",
        bijkomend: "Ik heb geen trek en ik heb één keer overgegeven, nadat de pijn begonnen was. Ik heb geen diarree en mijn huisgenoten zijn niet ziek.",
        onderzoek: "drukpijn op één vaste plek rechtsonder, die bij hoesten toeneemt.",
        crp: "42", leukocyten: "13,8", hemoglobine: "9,3", natrium: "139", kreatinine: "79",
        echo: "Dunne en dikke darm zijn voor zover zichtbaar normaal. De appendix is door darmgas niet herkenbaar in beeld gekomen.",
      },
    },
    {
      variantId: "b",
      facts: {
        begin: "rond de navel", nu: "rechtsonder in de buik",
        beloop: "Gisteravond begon het vaag rond mijn navel. Vanochtend verschoof het naar rechtsonder en nu komt het daar in golven.",
        bijkomend: "Ik heb sinds gisteren waterdunne ontlasting en twee huisgenoten hebben precies hetzelfde. Ik heb niet overgegeven.",
        onderzoek: "wisselende drukpijn in een groter gebied onder in de buik, die bij hoesten niet toeneemt.",
        crp: "14", leukocyten: "9,2", hemoglobine: "9,1", natrium: "138", kreatinine: "84",
        echo: "In de darmlissen is vocht te zien en de darm beweegt goed. De appendix is door darmgas niet herkenbaar in beeld gekomen.",
      },
    },
  ],
  startNode: "start", nodes: nodes(all),
  endSummary: {
    a: `${steps}Bijkomende klachten en onderzoek: de vaste drukpijn die bij hoesten toeneemt, zonder diarree, maakt een ontsteking van de appendix waarschijnlijker. Bloedonderzoek: CRP en leukocyten liggen boven het interval en passen bij een ontstekingsreactie, maar noemen geen orgaan. Echo: onvoldoende, want de appendix is niet beoordeeld. Overdracht: een ontsteking van de appendix hoort erin als vermoeden, met de open vraag over de appendix erbij. Afloop in deze fictieve casus: na eigen beoordeling en aanvullend onderzoek stelde het team een ontsteking van de appendix vast.`,
    b: `${steps}Bijkomende klachten en onderzoek: waterdunne ontlasting, zieke huisgenoten en wisselende drukpijn maken een darminfectie waarschijnlijker. Bloedonderzoek: het CRP is licht verhoogd en de leukocyten liggen binnen het interval. Dat past bij meerdere verklaringen en sluit niets uit. Echo: onvoldoende, want de appendix is niet beoordeeld. Overdracht: een darminfectie hoort erin als vermoeden, met de open vraag over de appendix erbij. Afloop in deze fictieve casus: na herbeoordeling nam de klacht vanzelf af. Het team hield het op een darminfectie als meest waarschijnlijke verklaring.`,
  },
  alternative: "Bloedonderzoek en beeldonderzoek mochten in beide volgordes. Ook in de overdracht kon het onderzoek van de buik voor of na de echo komen, en waren samen beoordelen en het beloop volgen allebei passende vragen.",
  sourceIds: ["bodyparts3d", "openstax-ap2e", "terminologia-anatomica", "eigen-casus"],
  reviewStatus: "draft", testOnly: true, compactRouteId: "een-plek-die-verschuift",
};

/** De eerste vier haltes met een eigen afsluiting, voor wie laboratorium, beeld en chirurgie nog niet heeft. */
const early: RouteNode[] = [
  ...all.slice(0, all.findIndex((n) => n.id === "opvragen")).map((n) => (n.id === "rangorde" && n.kind === "opdracht" ? { ...n, next: "stand" } : n)),
  {
    id: "stand", kind: "opdracht", buildingId: "reden", objectiveId: "b8", title: "De stand opmaken", practiceLabel: "Weten en vermoeden scheiden",
    scene: "Ties vertelt: \"{{bijkomend}}\" Bij het onderzoek van de buik is vastgesteld: {{onderzoek}} Voordat je verdergaat, schrijf je op wat je weet en wat nog openstaat.",
    task: task("Maak de stand op met de gegevens die je nu hebt.", [
      classify("stand", "Leg elke zin op de goede plek.", { vast: "Verteld of vastgesteld", vermoed: "Vermoeden", open: "Vraag die openstaat" }, {
        a: ["Is de appendix betrokken?", "open"], b: ["De pijn begon {{begin}} en zit nu {{nu}}.", "vast"], c: ["Er kan sprake zijn van een darminfectie.", "vermoed"],
      }, { a: "Dit is een vraag. Verhaal en onderzoek geven er nog geen zeker antwoord op.", b: "Dit heeft Ties zelf verteld.", c: "Dit is een mogelijke verklaring. Niemand heeft dit vastgesteld." }),
      choice("vervolg", "Wat vertel je Ties over het vervolg?", {
        a: "De oorzaak staat vast, dus verder onderzoek is niet nodig.", b: "We kunnen nog niets zeggen, dus we beginnen helemaal opnieuw.", c: "We hebben mogelijke verklaringen en gaan gericht verder zoeken.",
      }, ["c"], { a: "Je hebt een verhaal en een onderzoek van de buik. Daarmee staat een oorzaak nog niet vast.", b: "Het verhaal en het onderzoek geven al richting. Die gegevens gebruik je bij de volgende stap." }),
    ], "Verhaal en onderzoek maken de ene verklaring waarschijnlijker dan de andere, maar bewijzen er geen. Wie dat onderscheid opschrijft, weet ook welke vraag de volgende stap moet beantwoorden.", { hint: "Vraag je per zin af: wie heeft dit verteld of gezien?" }),
    replyRight: "Dan weet ik waar ik aan toe ben.", replyWrong: "Dus wat weten jullie nu wel en niet?",
    remediation: {
      text: "Een feit is verteld of gemeten. Een vermoeden is jouw uitleg daarbij. Een open vraag is wat je nog moet uitzoeken.",
      task: task("Een andere fictieve persoon heeft sinds gisteren oorpijn.", [
        choice("feit", "Welke zin is een feit?", { a: "De oorpijn komt vast door het zwemmen.", b: "Is het trommelvlies rood?", c: "De oorpijn begon gisteren." }, ["c"], { a: "Dit is een verklaring die nog niet is onderzocht.", b: "Dit is een vraag die nog openstaat." }),
      ], "Het begin van de oorpijn is verteld. De oorzaak en de toestand van het trommelvlies moeten nog worden uitgezocht."),
    },
    next: "einde",
  },
  { id: "einde", kind: "einde", buildingId: "plein", title: "Een duidelijke tussenstand", scene: "Ties leest je aantekeningen mee en knikt. De volgende stap van het onderzoek kan worden gepland." },
];
const EARLY_FACTS = ["begin", "nu", "beloop", "bijkomend", "onderzoek"];

export const bellyCompact: RouteDefinition = {
  ...belly, routeId: "een-plek-die-verschuift", version: 1, title: "Een plek die verschuift", kind: "regulier", level: 2, minutes: [8, 12], compactRouteId: undefined,
  requiredBuildings: ["gesprek", "organen", "darm", "reden"],
  objectives: [...belly.objectives.slice(0, 4), { id: "b8", label: "Weten en vermoeden scheiden" }],
  variants: belly.variants.map((v) => ({ ...v, facts: Object.fromEntries(EARLY_FACTS.map((key) => [key, v.facts[key]])) })),
  nodes: nodes(early),
  endSummary: {
    a: `${steps}Bijkomende klachten en onderzoek: de vaste drukpijn die bij hoesten toeneemt, zonder diarree, maakt een ontsteking van de appendix waarschijnlijker. Vastgesteld is dat nog niet: daarvoor is verder onderzoek nodig.`,
    b: `${steps}Bijkomende klachten en onderzoek: waterdunne ontlasting, zieke huisgenoten en wisselende drukpijn maken een darminfectie waarschijnlijker. Een andere oorzaak is daarmee niet uitgesloten: daarvoor is verder onderzoek nodig.`,
  },
  alternative: "Je kon het gesprek met drie verschillende vragen beginnen. Elke opening kwam uit bij dezelfde tijdlijn.",
};
