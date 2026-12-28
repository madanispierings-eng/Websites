import { aflezen, figuur, getal, keuze, tabel, type DoelRij, type Opgave } from "../fysio/bouw";
import { boxplot, dichtheid, gegevens, gemiddelde, klassen, kwartielen, mediaan, sd, staven } from "./reken";
import { reeks } from "../fysio/model";

/** Variabelen (gebied 1), Verdelingen (gebied 2) en Spreiding (gebied 3). Alle personen en getallen zijn verzonnen. */

const BRON = ["openstax-stat2e", "eigen-berekening"];
const FICTIEF = "Fictieve gegevens, alleen om mee te oefenen.";
const pct = { altUnits: [{ unit: "deel van 1", factor: 100 }] };

const wacht = [4, 6, 8, 10, 12];
const pols = [52, 58, 60, 61, 69];
const scheef = [12, 14, 15, 15, 18, 20, 22, 25, 75];
const herstel = [3, 5, 6, 8, 9, 12, 15, 20];
const doos = [22, 26, 30, 34, 38, 44, 50, 64];
const ligduur = [1, 1, 2, 2, 2, 3, 3, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9, 11, 13];
const cijfers = [3.2, 3.8, 4.1, 4.6, 5.3, 5.5, 5.9, 6.1, 6.4, 6.6, 6.8, 7.0, 7.2, 7.5, 7.7, 7.9, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.8, 8.9, 9.1, 9.4];

const spreiding = (naam: string, unit: string, x: number[], ander: string, y: (string | number)[]): Opgave => ({
  modeId: "07", difficulty: 2, stem: `Bereken hoe sterk de ${naam.toLowerCase()} spreidt. De vijf personen zijn een steekproef uit een grotere groep.`, context: FICTIEF,
  table: tabel("Metingen bij vijf personen", ["Persoon", `${naam} (${unit})`, ander], x.map((v, i) => [`Persoon ${i + 1}`, v, y[i]])),
  steps: [
    getal("gemiddelde", `Bereken het gemiddelde van de ${naam.toLowerCase()}.`, gemiddelde(x), unit, 0, "Tel de vijf waarden uit de juiste kolom op en deel door 5."),
    keuze("noemer", "Door welk getal deel je de som van de gekwadrateerde afwijkingen?", "4", [
      ["5", "Je schat hier de spreiding van een grotere groep uit een steekproef. Dan deel je door het aantal min 1."],
      ["10", "Er zijn vijf metingen. Dit getal hoort niet bij deze berekening."], ["25", "Het aantal wordt niet gekwadrateerd."]]),
    getal("sd", "Bereken de standaarddeviatie.", sd(x), unit, 1, "Kwadrateer elke afwijking van het gemiddelde, tel op, deel door 4 en neem daarna de wortel."),
  ],
  hint: "Standaarddeviatie = √(som van de gekwadrateerde afwijkingen / (n − 1)).",
  explanation: "De standaarddeviatie is de wortel uit de gemiddelde gekwadrateerde afwijking. Bij een steekproef deel je door n − 1. De eenheid is die van de metingen zelf.",
});

const histogram = (x: number[], naam: string, unit: string, van: number, breedte: number, aantal: number, yMax: number, staart: "rechts" | "links"): Opgave => {
  const k = klassen(x, van, breedte, aantal);
  const top = k.reduce((a, b) => (b.n > a.n ? b : a));
  const [goed, om] = staart === "rechts" ? ["Het gemiddelde is hoger dan de mediaan", "Het gemiddelde is lager dan de mediaan"] : ["Het gemiddelde is lager dan de mediaan", "Het gemiddelde is hoger dan de mediaan"];
  return {
    modeId: "06", difficulty: 2, stem: `Het histogram toont de ${naam.toLowerCase()} van ${x.length} personen.`,
    context: `${FICTIEF} Elke staaf is een klasse van ${breedte} ${breedte === 1 ? unit.replace(/en$/, "") : unit} breed. Een waarde op een grens telt mee in de klasse rechts daarvan.`,
    figures: [figuur("histogram", `Verdeling van de ${naam.toLowerCase()}`, [naam, unit, van, van + breedte * aantal, breedte], ["Aantal personen", "", 0, yMax, yMax / 5], [{ id: "n", label: "Aantal per klasse", points: staven(k, breedte) }])],
    steps: [
      aflezen("klasse", "Zet de aflezer midden in de klasse met de meeste personen.", "histogram", top.van + breedte / 2, breedte / 2, "Zoek de hoogste staaf en lees de plaats op de horizontale as af."),
      keuze("staart", "Aan welke kant heeft de verdeling een lange staart?", staart === "rechts" ? "Aan de kant van de hoge waarden" : "Aan de kant van de lage waarden", [
        [staart === "rechts" ? "Aan de kant van de lage waarden" : "Aan de kant van de hoge waarden", "Aan die kant loopt de verdeling juist steil af."], ["De verdeling is symmetrisch", "Aan één kant liggen veel verder verspreide waarden dan aan de andere kant."]]),
      keuze("maten", "Wat verwacht je van gemiddelde en mediaan?", goed, [
        [om, "Waarden in de lange staart trekken het gemiddelde naar zich toe. De mediaan verschuift nauwelijks."],
        ["Het gemiddelde is gelijk aan de mediaan", "Dat past bij een symmetrische verdeling."]]),
    ],
    explanation: "De lange staart geeft de scheefheid aan en trekt het gemiddelde mee. De mediaan is minder gevoelig voor uitschieters.",
  };
};

const cum: [number, number][] = [[0, 0], [5, 10], [10, 35], [15, 65], [20, 85], [25, 95], [30, 100]];

export const beschrijven: [DoelRij, Opgave[]][] = [
  [["noemer", 1, "verhouding", "Verhoudingen", "De juiste noemer bij een percentage", ["noemer", "proportie"], ["percentage", "letsel"], BRON], [
    {
      modeId: "07", difficulty: 1, stem: "Op een voorlichtingskaart moet staan welk percentage van de spelers dit seizoen minstens één enkelletsel had. Alleen wie echt speelde, telt mee.", context: `${FICTIEF} Sommige spelers hadden meer dan één enkelletsel.`,
      table: tabel("Cijfers van een sportvereniging", ["Gegeven", "Aantal"], [["Alle leden", 800], ["Leden die dit seizoen speelden", 640], ["Enkelletsels in totaal", 120], ["Spelers met minstens één enkelletsel", 96], ["Trainingen per seizoen", 70]]),
      steps: [
        gegevens("Kies de twee gegevens die je nodig hebt.", ["Leden die dit seizoen speelden", "Spelers met minstens één enkelletsel"], [
          ["Alle leden", "Leden die niet speelden, horen niet in de gevraagde groep."], ["Enkelletsels in totaal", "Dat telt letsels, geen personen. Iemand met twee letsels telt dan dubbel."], ["Trainingen per seizoen", "Het aantal trainingen zegt niets over het aandeel spelers."]]),
        getal("uitkomst", "Bereken het percentage.", (96 / 640) * 100, "%", 0, "Deel het aantal spelers met een letsel door het aantal spelers, niet door alle leden.", pct),
        keuze("uitleg", "Hoe leg je deze uitkomst uit in aantallen?", "Van elke 100 spelers hadden er 15 een enkelletsel", [
          ["Van elke 100 leden hadden er 15 een enkelletsel", "De noemer bestond alleen uit leden die speelden."], ["Van elke 100 enkelletsels kwamen er 15 bij spelers voor", "Dat draait teller en noemer om."], ["Er waren in totaal 15 enkelletsels", "Een percentage is geen absoluut aantal."]]),
      ],
      explanation: "De noemer is de groep waarover je iets wilt zeggen. De teller bevat alleen personen uit diezelfde groep: 96 van de 640 is 15%.",
    },
    {
      modeId: "07", difficulty: 2, stem: "Welk percentage van de vrouwen bij wie een polsfoto werd gemaakt, had een breuk?", context: FICTIEF,
      table: tabel("Polsfoto's op een spoedeisende hulp", ["Groep", "Foto's", "Breuk"], [["Vrouwen", 150, 45], ["Mannen", 100, 15], ["Totaal", 250, 60]]),
      steps: [
        keuze("noemer", "Welk getal is de noemer?", "150", [["250", "Dat zijn alle foto's, dus ook die van mannen."], ["60", "Dan bereken je welk deel van de breuken bij vrouwen voorkwam."], ["45", "Dat is de teller: het aantal vrouwen met een breuk."]]),
        getal("uitkomst", "Bereken het percentage.", (45 / 150) * 100, "%", 0, "Deel 45 door het aantal vrouwen met een foto.", pct),
        keuze("uitleg", "45 van de 60 breuken waren bij vrouwen. Wat beschrijft dat getal?", "Het aandeel vrouwen onder de personen met een breuk", [
          ["De kans op een breuk als een vrouw een foto krijgt", "Dan is de noemer het aantal vrouwen met een foto."], ["Het aandeel breuken onder alle foto's", "Dan is de noemer 250."]]),
      ],
      explanation: "Let op de woorden na 'van'. Van de vrouwen met een foto had 30% een breuk. Van de personen met een breuk was 75% vrouw.",
    },
    {
      modeId: "07", difficulty: 1, stem: "Op een kaart staat: 12% van de deelnemers aan een hardloopgroep kreeg een knieklacht. Hoeveel deelnemers zijn dat?", context: FICTIEF,
      table: tabel("Hardloopgroep", ["Gegeven", "Waarde"], [["Aanmeldingen", 500], ["Deelnemers", 450], ["Deelnemers met een knieklacht", "12%"], ["Gemiddelde leeftijd", "34 jaar"]]),
      steps: [
        keuze("noemer", "Van welk aantal neem je 12%?", "450", [["500", "Niet iedereen die zich aanmeldde, deed ook mee."], ["100", "Dan krijg je het aantal per 100 deelnemers, niet het aantal in deze groep."]]),
        getal("uitkomst", "Bereken het aantal deelnemers met een knieklacht.", 0.12 * 450, "personen", 0, "Vermenigvuldig het aantal deelnemers met 0,12."),
      ],
      explanation: "Een percentage krijgt pas betekenis met de noemer erbij. 12% van 450 deelnemers is 54 deelnemers.",
    },
  ]],

  [["meetniveau", 1, "soort", "Soorten variabelen", "Meetniveau en passende samenvatting", ["schaalniveau", "nominaal, ordinaal en numeriek"], ["variabelen"], BRON], [
    ...([
      [["Bloedgroep", "Pijn", "Lengte (cm)"], [["A", "licht", 168], ["O", "matig", 181], ["O", "geen", 175], ["B", "ernstig", 162], ["O", "matig", 190], ["A", "licht", 171], ["AB", "matig", 179], ["A", "geen", 166]], "bloedgroep O", 3],
      [["Woonplaats", "Tevredenheid", "Opnameduur (dagen)"], [["Leiden", "laag", 2], ["Delft", "hoog", 5], ["Leiden", "midden", 3], ["Gouda", "hoog", 1], ["Leiden", "hoog", 4], ["Leiden", "laag", 7], ["Delft", "midden", 2], ["Leiden", "hoog", 3], ["Gouda", "midden", 6], ["Delft", "laag", 2]], "woonplaats Leiden", 5],
    ] as [string[], (string | number)[][], string, number][]).map(([kop, rijen, groep, n]): Opgave => ({
      modeId: "07", difficulty: 2, stem: `Je vat een dataset met ${rijen.length} personen samen. Bepaal eerst wat voor soort variabelen je hebt.`, context: `${FICTIEF} ${kop[1]} is gemeten met geordende antwoorden.`,
      table: tabel("Gegevens per persoon", ["Persoon", ...kop], rijen.map((r, i) => [i + 1, ...r])),
      steps: [
        { id: "soort", kind: "classify", prompt: "Leg elke variabele in het juiste vak.", items: kop.map((label, i) => ({ id: `k${i + 1}`, label })),
          bins: [{ id: "a", label: "Ordinaal: categorieën met een volgorde" }, { id: "b", label: "Numeriek: getallen met gelijke stappen" }, { id: "c", label: "Nominaal: categorieën zonder volgorde" }],
          accepted: { k1: ["c"], k2: ["a"], k3: ["b"] },
          errors: { k1: `${kop[0]} heeft categorieën zonder logische volgorde.`, k2: `Bij ${kop[1].toLowerCase()} is er een volgorde, maar de stappen zijn niet meetbaar even groot.`, k3: `${kop[2]} is een getal waarmee je verschillen kunt uitrekenen.` } },
        keuze("maat", `Welke centrummaat past bij ${kop[1].toLowerCase()}?`, "De mediaan", [
          ["Het rekenkundig gemiddelde", "De afstand tussen de categorieën is onbekend, dus optellen en delen heeft geen vaste betekenis."], ["De standaarddeviatie", "Dat is een spreidingsmaat, geen centrummaat."]]),
        getal("uitkomst", `Welk percentage van de personen heeft ${groep}?`, (n / rijen.length) * 100, "%", 1, `Tel de personen met ${groep} en deel door alle ${rijen.length} personen.`, pct),
      ],
      explanation: "Het meetniveau bepaalt welke samenvatting zinvol is. Nominaal: percentages of modus. Ordinaal: ook de mediaan. Numeriek: ook gemiddelde en standaarddeviatie.",
    })),
  ]],

  [["incidentie", 1, "verhouding", "Verhoudingen", "Cumulatieve incidentie berekenen", ["incidentieproportie", "nieuwe gevallen onder risico"], ["epidemiologie"], BRON], [
    ...([[2000, 200, 90, 25], [1500, 300, 48, 12]] as const).map(([inwoners, bestaand, nieuw, verhuisd]): Opgave => ({
      modeId: "07", difficulty: 2, stem: "Bereken welk deel van de mensen die de aandoening nog niet hadden, haar in één jaar kreeg.", context: `${FICTIEF} Iedereen is het hele jaar gevolgd. De aandoening is blijvend: wie haar heeft, kan haar niet opnieuw krijgen.`,
      table: tabel("Onderzoek in een dorp, één jaar", ["Gegeven", "Aantal"], [["Personen bij de start", inwoners], ["Had de aandoening al bij de start", bestaand], ["Nieuwe gevallen tijdens het jaar", nieuw], ["Verhuisd binnen het dorp", verhuisd]]),
      steps: [
        getal("risico", "Hoeveel personen lopen bij de start risico om de aandoening te krijgen?", inwoners - bestaand, "personen", 0, "Trek de personen die de aandoening al hebben af van het totaal."),
        getal("uitkomst", "Bereken de cumulatieve incidentie over het jaar.", (nieuw / (inwoners - bestaand)) * 100, "%", 1, "Deel de nieuwe gevallen door de personen die bij de start nog geen aandoening hadden.", pct),
        keuze("uitleg", "Wat zou je berekenen met alle zieken op 31 december gedeeld door alle inwoners?", "De prevalentie op die dag", [
          ["De cumulatieve incidentie van het jaar", "Daarvoor tellen alleen nieuwe gevallen en personen met risico."], ["De sterfte in dat jaar", "Er is niets gegeven over overlijden."]]),
      ],
      explanation: "Incidentie gaat over nieuwe gevallen onder mensen die nog ziek kunnen worden. Bestaande gevallen horen daarom niet in de noemer.",
    })),
  ]],

  [["scheefheid", 2, "vorm", "Vorm van een verdeling", "Scheve verdeling herkennen", ["rechtsscheef", "linksscheef", "scheefheid"], ["histogram", "mediaan"], BRON], [
    histogram(ligduur, "Ligduur", "dagen", 0, 2, 7, 10, "rechts"), histogram(cijfers, "Toetsscore", "punten", 3, 1, 7, 10, "links"),
    {
      modeId: "07", difficulty: 2, stem: "Je wilt met één getal beschrijven hoe lang iemand meestal moet wachten.", context: FICTIEF,
      table: tabel("Wachttijd van negen bezoekers", ["Bezoeker", "Wachttijd (min)", "Leeftijd (jaar)"], [22, 15, 75, 12, 18, 25, 15, 20, 14].map((v, i) => [i + 1, v, [44, 31, 67, 25, 52, 38, 71, 29, 60][i]])),
      steps: [
        getal("gemiddelde", "Bereken de gemiddelde wachttijd.", gemiddelde(scheef), "min", 0, "Tel alle wachttijden op en deel door 9."),
        getal("mediaan", "Bepaal de mediaan van de wachttijd.", mediaan(scheef), "min", 0, "Zet de wachttijden eerst op volgorde en neem dan de vijfde."),
        keuze("uitleg", "Welke maat past het best bij de wachttijd van een doorsnee bezoeker?", "De mediaan, want één extreme waarde trekt het gemiddelde omhoog", [
          ["Het gemiddelde, want dat gebruikt alle waarden", "Juist daardoor weegt de wachttijd van 75 minuten zwaar mee."], ["Het gemiddelde, want de verdeling is symmetrisch", "Er is een duidelijke uitschieter aan de hoge kant."]]),
      ],
      explanation: "Bij een scheve verdeling beschrijft de mediaan de doorsnee waarneming beter. Het verschil tussen gemiddelde en mediaan wijst op scheefheid.",
    },
  ]],

  [["cumulatief", 2, "cumulatief", "Cumulatieve verdeling", "Mediaan uit een cumulatieve verdeling", ["cumulatieve frequentie", "P50"], ["mediaan", "grafiek"], BRON], [
    {
      modeId: "06", difficulty: 2, stem: "De grafiek toont welk percentage van de patiënten na een bepaald aantal dagen hersteld was.", context: `${FICTIEF} Tussen de berekende punten loopt een rechte lijn.`,
      figures: [figuur("cum", "Cumulatief percentage hersteld", ["Tijd", "dagen", 0, 30, 5], ["Hersteld", "%", 0, 100, 10], [{ id: "c", label: "Hersteld tot en met dit tijdstip", points: cum }])],
      steps: [
        aflezen("mediaan", "Zet de aflezer op de mediane hersteltijd.", "cum", 12.5, 1, "Zoek 50% op de verticale as en ga horizontaal naar de lijn."),
        getal("aandeel", "Welk percentage herstelde tussen dag 10 en dag 15?", 65 - 35, "%", 0, "Trek het percentage op dag 10 af van dat op dag 15.", { tolerance: 3, rounding: "Rond af op een heel percentage. Een afleesfout van 3 procentpunt telt nog goed." }),
        keuze("uitleg", "Wat betekent een steil stuk in deze grafiek?", "In die periode herstelden veel patiënten", [["In die periode herstelden weinig patiënten", "Dan loopt de lijn juist vlak."], ["Het herstel per patiënt verliep daar sneller", "De grafiek telt patiënten en toont niet hoe snel één patiënt herstelt."]]),
      ],
      explanation: "De mediaan lees je af bij 50%. Het verschil tussen twee punten is het aandeel in die periode.",
    },
    {
      modeId: "07", difficulty: 2, stem: "De tabel geeft de herstelduur in klassen. Bepaal in welke klasse de mediaan ligt.", context: FICTIEF,
      table: tabel("Herstelduur", ["Klasse", "Aantal patiënten", "Aantal vrouwen"], [["0 tot 7 dagen", 12, 7], ["7 tot 14 dagen", 30, 14], ["14 tot 21 dagen", 24, 13], ["21 tot 28 dagen", 9, 5], ["28 tot 35 dagen", 5, 2]]),
      steps: [
        getal("totaal", "Hoeveel patiënten zijn er in totaal?", 12 + 30 + 24 + 9 + 5, "personen", 0, "Tel de kolom met patiënten op, niet die met vrouwen."),
        getal("uitkomst", "Welk percentage was binnen 14 dagen hersteld?", ((12 + 30) / 80) * 100, "%", 1, "Tel de eerste twee klassen op en deel door het totaal.", pct),
        keuze("klasse", "In welke klasse ligt de mediaan?", "7 tot 14 dagen", [["14 tot 21 dagen", "De helft van de patiënten is al vóór dag 14 bereikt."], ["0 tot 7 dagen", "Na 7 dagen is nog maar 15% hersteld."], ["21 tot 28 dagen", "Dan is de helft allang gepasseerd."]]),
      ],
      explanation: "Tel de klassen op tot je de helft van alle patiënten passeert. Na 7 dagen is dat 15%, na 14 dagen 52,5%.",
    },
  ]],

  [["normaalgebied", 2, "normaal", "Normale verdeling", "Middelste 95% van een normale verdeling", ["95%-gebied", "normale verdeling"], ["normale verdeling"], BRON], [
    {
      modeId: "06", difficulty: 2, stem: "De bovendruk in een fictieve groep is normaal verdeeld met een gemiddelde van 120 mmHg en een standaarddeviatie van 10 mmHg.", context: `${FICTIEF} De middelste 95% ligt tussen gemiddelde − 1,96 · SD en gemiddelde + 1,96 · SD.`,
      figures: [figuur("normaal", "Verdeling van de bovendruk", ["Bovendruk", "mmHg", 80, 160, 10], ["Dichtheid", "per mmHg", 0, 0.05, 0.01], [{ id: "d", label: "Normale verdeling", points: reeks((x) => dichtheid((x - 120) / 10) / 10, 80, 160, 80) }])],
      steps: [
        aflezen("gebied", "Begrens het gebied met de middelste 95% van de waarden.", "normaal", [100.4, 139.6], 2, "Reken 1,96 · 10 mmHg naar beide kanten vanaf 120 mmHg."),
        keuze("rest", "Welk deel van de groep ligt boven de bovengrens?", "2,5%", [["5%", "De overige 5% verdeelt zich over twee staarten."], ["16%", "Dat is ongeveer het deel boven gemiddelde + 1 SD."], ["95%", "Dat is het deel tussen beide grenzen."]]),
      ],
      explanation: "Bij een normale verdeling ligt 95% binnen 1,96 standaarddeviatie van het gemiddelde. Door de symmetrie blijft aan elke kant 2,5% over.",
    },
    {
      modeId: "07", difficulty: 2, stem: "Bereken de ondergrens van het gebied met de middelste 95% van de lichaamslengten.", context: `${FICTIEF} De lengte is normaal verdeeld. Gebruik de factor 1,96.`,
      table: tabel("Lengte in een groep volwassenen", ["Gegeven", "Waarde"], [["Aantal personen", 400], ["Gemiddelde lengte (cm)", 170], ["Standaarddeviatie (cm)", 7], ["Langste persoon (cm)", 194]]),
      steps: [
        gegevens("Kies de gegevens die je voor de ondergrens nodig hebt.", ["Gemiddelde lengte", "Standaarddeviatie"], [["Aantal personen", "Voor de spreiding van personen heb je het aantal niet nodig. Dat is wel nodig voor een standaardfout."], ["Langste persoon", "Eén uiterste waarde bepaalt het gebied niet."]]),
        getal("uitkomst", "Bereken de ondergrens.", 170 - 1.96 * 7, "cm", 1, "Trek 1,96 · 7 cm van het gemiddelde af. Deel de standaarddeviatie niet door de wortel uit het aantal.", { altUnits: [{ unit: "m", factor: 100 }] }),
        getal("aantal", "Hoeveel van de 400 personen verwacht je binnen de middelste 95%?", 0.95 * 400, "personen", 0, "Neem 95% van 400."),
      ],
      explanation: "Dit gebied beschrijft de spreiding van personen: gemiddelde min of plus 1,96 standaarddeviatie. Het is iets anders dan een betrouwbaarheidsinterval van het gemiddelde.",
    },
  ]],

  [["standaarddeviatie", 3, "sd", "Standaarddeviatie", "Standaarddeviatie van een steekproef", ["SD", "standaardafwijking"], ["spreiding", "rekenen"], BRON], [
    spreiding("Wachttijd", "min", wacht, "Leeftijd (jaar)", [34, 51, 28, 45, 62]), spreiding("Hartslag", "slagen/min", pols, "Rookt", ["nee", "ja", "nee", "nee", "ja"]),
  ]],

  [["kwartielafstand", 3, "kwartielen", "Kwartielen", "Interkwartielafstand", ["IQR", "kwartielafstand"], ["spreiding", "boxplot"], BRON], [
    {
      modeId: "07", difficulty: 2, stem: "Bereken de interkwartielafstand van de hersteltijd.", context: `${FICTIEF} Afspraak: het eerste kwartiel is de mediaan van de laagste vier waarden, het derde kwartiel die van de hoogste vier.`,
      table: tabel("Hersteltijd van acht patiënten", ["Patiënt", "Hersteltijd (dagen)", "Kamer"], [12, 5, 20, 3, 9, 6, 15, 8].map((v, i) => [i + 1, v, [4, 2, 7, 1, 3, 8, 5, 6][i]])),
      steps: [
        getal("q1", "Bepaal het eerste kwartiel.", kwartielen(herstel)[0], "dagen", 1, "Zet de hersteltijden op volgorde. Neem het gemiddelde van de tweede en de derde waarde."),
        getal("q3", "Bepaal het derde kwartiel.", kwartielen(herstel)[1], "dagen", 1, "Neem op volgorde het gemiddelde van de zesde en de zevende waarde."),
        getal("uitkomst", "Bereken de interkwartielafstand.", kwartielen(herstel)[1] - kwartielen(herstel)[0], "dagen", 1, "Trek het eerste kwartiel af van het derde."),
        keuze("uitleg", "De langste hersteltijd blijkt 60 dagen te zijn in plaats van 20. Wat gebeurt er met de interkwartielafstand?", "Die blijft gelijk", [["Die wordt drie keer zo groot", "Alleen de hoogste waarde verandert. Die doet niet mee aan het derde kwartiel."], ["Die wordt 40 dagen groter", "Dat geldt voor het verschil tussen hoogste en laagste waarde."]]),
      ],
      explanation: "De interkwartielafstand omvat de middelste helft van de waarnemingen. Een enkele uitschieter heeft er daarom weinig invloed op.",
    },
    {
      modeId: "06", difficulty: 2, stem: "De boxplot toont de leeftijd van acht deelnemers.", context: `${FICTIEF} De uiteinden van de lijn zijn de laagste en de hoogste waarde. De verticale plaats heeft geen betekenis.`,
      figures: [figuur("box", "Leeftijd van de deelnemers", ["Leeftijd", "jaar", 10, 70, 10], ["Ligging in de tekening", "", 0, 2, 1], [{ id: "b", label: "Boxplot", points: boxplot(doos, 1, 0.4) }])],
      steps: [
        aflezen("doos", "Begrens het deel tussen het eerste en het derde kwartiel.", "box", kwartielen(doos), 1.5, "De linker- en rechterrand van de doos zijn het eerste en het derde kwartiel."),
        getal("uitkomst", "Bereken de interkwartielafstand.", kwartielen(doos)[1] - kwartielen(doos)[0], "jaar", 0, "Trek de linkerrand van de doos af van de rechterrand. Neem niet de uiteinden van de lijn.", { tolerance: 3, rounding: "Rond af op een heel jaar. Een afleesfout van 3 jaar telt nog goed." }),
        keuze("uitleg", "Welk deel van de deelnemers valt binnen de doos?", "Ongeveer de helft", [["Ongeveer 95%", "Dat hoort bij gemiddelde ± 1,96 SD in een normale verdeling."], ["Ongeveer een kwart", "Een kwart ligt tussen twee opeenvolgende kwartielen. De doos omvat er twee."], ["Iedereen", "Ook buiten de doos liggen deelnemers, langs de lijnen."]]),
      ],
      explanation: "De doos loopt van het eerste tot het derde kwartiel en bevat de middelste helft. De lengte van de doos is de interkwartielafstand.",
    },
  ]],

  [["z-score", 3, "standaardiseren", "Standaardiseren", "Z-score van een waarneming", ["z-waarde", "standaardscore"], ["spreiding", "normale verdeling"], BRON], [
    {
      modeId: "07", difficulty: 2, stem: "Een persoon is 172 cm lang. Druk uit hoe ver dat van het gemiddelde van de groep ligt, gemeten in standaarddeviaties.", context: FICTIEF,
      table: tabel("Gegevens van de groep", ["Gegeven", "Waarde"], [["Gemiddelde lengte (cm)", 160], ["Standaarddeviatie (cm)", 8], ["Aantal personen", 64], ["Mediane lengte (cm)", 159]]),
      steps: [
        keuze("formule", "Welke berekening geeft de z-score?", "(waarde − gemiddelde) / standaarddeviatie", [["(waarde − gemiddelde) / aantal", "Het aantal personen doet hier niet mee."], ["(gemiddelde − waarde) / standaarddeviatie", "Dan krijgt een lange persoon een negatieve score."], ["waarde / standaarddeviatie", "Je moet eerst de afstand tot het gemiddelde nemen."]]),
        getal("uitkomst", "Bereken de z-score.", (172 - 160) / 8, "SD", 1, "Neem de afstand tot het gemiddelde, 12 cm, en deel door de standaarddeviatie."),
      ],
      explanation: "Een z-score telt hoeveel standaarddeviaties een waarde boven of onder het gemiddelde ligt.",
    },
    {
      modeId: "06", difficulty: 2, stem: "Een testscore is normaal verdeeld met gemiddelde 100 en standaarddeviatie 15.", context: FICTIEF,
      figures: [figuur("normaal", "Verdeling van de testscore", ["Score", "punten", 40, 160, 20], ["Dichtheid", "per punt", 0, 0.03, 0.01], [{ id: "d", label: "Normale verdeling", points: reeks((x) => dichtheid((x - 100) / 15) / 15, 40, 160, 80) }])],
      steps: [
        aflezen("punt", "Zet de aflezer op de score met een z-score van −1,6.", "normaal", 100 - 1.6 * 15, 2.5, "Ga vanaf 100 punten 1,6 · 15 punten naar links."),
        getal("uitkomst", "Bereken de z-score van iemand met 130 punten.", (130 - 100) / 15, "SD", 1, "Deel de afstand tot 100 door 15."),
        keuze("uitleg", "Op een andere test heeft dezelfde persoon een z-score van 1,0. Op welke test scoort hij hoger ten opzichte van de groep?", "Op de eerste test, met 130 punten", [["Op de andere test", "Een z-score van 1,0 ligt dichter bij het groepsgemiddelde."], ["Dat is zonder de ruwe scores niet te zeggen", "De z-score maakt verschillende schalen juist vergelijkbaar."]]),
      ],
      explanation: "Met z-scores vergelijk je waarden van verschillende schalen, omdat elke score is uitgedrukt in de eigen standaarddeviatie.",
    },
  ]],
];
