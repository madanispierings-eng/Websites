import { aflezen, figuur, getal, keuze, nl, tabel, type DoelRij, type Opgave } from "../fysio/bouw";
import { reeks, snijpunt } from "../fysio/model";
import { correlatie, gegevens, gemiddelde, interval, power, regressie, som, stelen, tweezijdig } from "./reken";

/** Intervallen (gebied 4), Hypothesetoetsen (gebied 5) en Correlatie (gebied 6). Alle onderzoeken zijn verzonnen. */

const BRON = ["openstax-stat2e", "eigen-berekening"];
const FICTIEF = "Fictieve gegevens, alleen om mee te oefenen.";

const biGemiddelde = (wat: string, unit: string, m: number, s: number, n: number, d: number, extra: [string, number]): Opgave => {
  const se = s / Math.sqrt(n);
  const [lo, hi] = [m - 1.96 * se, m + 1.96 * se];
  return {
    modeId: "07", difficulty: 2, stem: `Bereken het 95%-betrouwbaarheidsinterval van ${wat} en leg het uit.`, context: `${FICTIEF} De deelnemers vormen een aselecte steekproef. Gebruik de factor 1,96, want de steekproef is groot genoeg.`,
    table: tabel("Resultaten van de steekproef", ["Gegeven", "Waarde"], [[`Steekproefgemiddelde (${unit})`, m], [`Standaarddeviatie (${unit})`, s], ["Aantal deelnemers", n], extra]),
    steps: [
      getal("se", "Bereken de standaardfout van het gemiddelde.", se, unit, d, "Deel de standaarddeviatie door de wortel uit het aantal deelnemers, niet door het aantal zelf."),
      getal("onder", "Bereken de ondergrens van het interval.", lo, unit, d, "Trek 1,96 · de standaardfout van het gemiddelde af. Gebruik niet de standaarddeviatie."),
      getal("boven", "Bereken de bovengrens van het interval.", hi, unit, d, "Tel 1,96 · de standaardfout bij het gemiddelde op."),
      keuze("uitleg", "Welke uitleg past bij dit interval?", "Zulke intervallen bevatten bij herhaald onderzoek in 95% van de gevallen het populatiegemiddelde", [
        ["95% van de deelnemers heeft een waarde binnen dit interval", "Dat zou over de spreiding van personen gaan. Daarvoor gebruik je de standaarddeviatie."],
        ["Bij een nieuwe steekproef ligt het gemiddelde met 95% zekerheid in dit interval", "Het interval gaat over het populatiegemiddelde, niet over het gemiddelde van een volgende steekproef."],
        ["Er is 5% kans dat de metingen fout zijn", "Het interval zegt niets over meetfouten."]]),
    ],
    explanation: "Het interval is het gemiddelde ± 1,96 standaardfout. De 95% slaat op de methode: op lange termijn bevat 95% van zulke intervallen het populatiegemiddelde.",
  };
};

const studies = ([["a", -3, 2, 3], ["b", -4, 1, 2], ["c", 1, 1.5, 1]] as const).map(([id, d, se, h]) => ({ id, d, h, lo: d - 1.96 * se, hi: d + 1.96 * se }));

const toets = (wat: string, unit: string, m: number, ref: number, s: number, n: number, kritiek: number): Opgave => {
  const se = s / Math.sqrt(n);
  const t = (m - ref) / se;
  const verwerp = Math.abs(t) > kritiek;
  return {
    modeId: "07", difficulty: 3, stem: `Toets of ${wat} afwijkt van de referentiewaarde. De nulhypothese is dat het populatiegemiddelde gelijk is aan de referentie.`,
    context: `${FICTIEF} Tweezijdige t-toets voor één steekproef met een significantieniveau van 5%. Verwerp de nulhypothese als t groter is dan ${nl(kritiek, 2)} of kleiner dan −${nl(kritiek, 2)}.`,
    table: tabel("Resultaten van de steekproef", ["Gegeven", "Waarde"], [[`Steekproefgemiddelde (${unit})`, m], [`Referentiewaarde (${unit})`, ref], [`Standaarddeviatie (${unit})`, s], ["Aantal deelnemers", n], ["Aantal uitgenodigden", n * 2 + 7]]),
    steps: [
      gegevens("Kies de gegevens die je voor de standaardfout nodig hebt.", ["Standaarddeviatie", "Aantal deelnemers"], [["Aantal uitgenodigden", "Alleen personen die gemeten zijn, tellen mee."], ["Referentiewaarde", "Die heb je pas nodig voor het verschil in de teller van t."], ["Steekproefgemiddelde", "Dat heb je pas nodig voor het verschil in de teller van t."]]),
      getal("t", "Bereken de t-waarde.", t, "standaardfouten", 1, "Deel het verschil met de referentie door de standaardfout, dus door s / √n."),
      keuze("besluit", "Wat besluit je?", verwerp ? "Ik verwerp de nulhypothese" : "Ik verwerp de nulhypothese niet", [
        [verwerp ? "Ik verwerp de nulhypothese niet" : "Ik verwerp de nulhypothese", verwerp ? "De t-waarde ligt voorbij de kritieke waarde." : "De t-waarde blijft binnen de kritieke grenzen."],
        ["De nulhypothese is bewezen", "Een toets kan een nulhypothese niet bewijzen."]]),
    ],
    explanation: "De t-waarde is het verschil met de referentie, uitgedrukt in standaardfouten. Pas voorbij de kritieke waarde verwerp je de nulhypothese. Niet verwerpen betekent niet dat zij waar is.",
  };
};

const N80 = snijpunt((n) => power(n, 5, 10) - 0.8, 5, 300);

const samenhang = (kx: string, ky: string, x: number[], y: number[], extra: [string, (string | number)[]]): Opgave => {
  const [mx, my] = [gemiddelde(x), gemiddelde(y)];
  const sxx = som(x.map((v) => (v - mx) ** 2));
  const syy = som(y.map((v) => (v - my) ** 2));
  const r = correlatie(x, y);
  return {
    modeId: "07", difficulty: 3, stem: `Bereken de correlatie tussen ${kx.split(" (")[0].toLowerCase()} en ${ky.split(" (")[0].toLowerCase()}.`,
    context: `${FICTIEF} Gemiddelden: ${nl(mx)} en ${nl(my)}. Som van de gekwadrateerde afwijkingen: ${nl(sxx)} voor ${kx.split(" (")[0].toLowerCase()} en ${nl(syy)} voor ${ky.split(" (")[0].toLowerCase()}.`,
    table: tabel("Metingen bij vijf personen", ["Persoon", kx, ky, extra[0]], x.map((v, i) => [i + 1, v, y[i], extra[1][i]])),
    steps: [
      getal("teller", "Bereken de som van de producten van de afwijkingen.", som(x.map((v, i) => (v - mx) * (y[i] - my))), "zonder eenheid", 0, "Neem per persoon beide afwijkingen van het gemiddelde, met hun teken. Vermenigvuldig ze en tel de vijf producten op."),
      getal("r", "Deel door de wortel uit het product van beide kwadratensommen. Hoe groot is r?", r, "zonder eenheid", 2, "Vermenigvuldig de twee gegeven kwadratensommen met elkaar en neem daarna de wortel."),
      keuze("uitleg", "Wat zegt het teken van r hier?", r > 0 ? "Hogere waarden van de ene variabele gaan samen met hogere van de andere" : "Hogere waarden van de ene variabele gaan samen met lagere van de andere", [
        [r > 0 ? "Hogere waarden van de ene variabele gaan samen met lagere van de andere" : "Hogere waarden van de ene variabele gaan samen met hogere van de andere", "Kijk of beide kolommen in dezelfde richting oplopen."],
        ["De ene variabele veroorzaakt de andere", "Een correlatie toont samenhang, geen oorzaak."]]),
    ],
    explanation: "De correlatie is het gezamenlijke verloop, gedeeld door de spreiding van beide variabelen. Zij ligt altijd tussen −1 en +1 en heeft geen eenheid.",
  };
};

const uitbijter = { x: [1, 2, 3, 4, 5, 6, 7, 8], y: [2, 3, 5, 5, 6, 1, 7, 9] };
const druk = { x: [30, 40, 50, 60, 70], y: [118, 124, 131, 135, 142] };
const drukLijn = regressie(druk.x, druk.y);
const dosis = { x: [2, 4, 6, 8], y: [10, 13, 19, 22] };
const dosisLijn = regressie(dosis.x, dosis.y);

const verklaard = (rijen: [string, number][], keus: number, uitleg: string): Opgave => {
  const [paar, r] = rijen[keus];
  return {
    modeId: "07", difficulty: 2, stem: `Hoeveel van de spreiding in de uitkomst hangt lineair samen met de voorspeller bij het paar "${paar}"?`, context: `${FICTIEF} Elk paar is met enkelvoudige lineaire regressie onderzocht.`,
    table: tabel("Correlaties in een onderzoek", ["Paar", "r"], rijen),
    steps: [
      keuze("formule", "Welke berekening heb je nodig?", "r²", [["√r", "Je neemt het kwadraat, niet de wortel."], ["1 − r", "De verklaarde variantie is het kwadraat van r."], ["r · 100", "Dat maakt van r een percentage zonder betekenis. Kwadrateer eerst."]]),
      getal("uitkomst", "Bereken de verklaarde variantie.", r * r * 100, "%", 0, "Kwadrateer r en vermenigvuldig met 100.", { altUnits: [{ unit: "deel van 1", factor: 100 }] }),
      keuze("uitleg", "Welke conclusie is toegestaan?", uitleg, [
        ["De voorspeller is de oorzaak van de uitkomst", "Samenhang alleen toont geen oorzaak. Een derde factor of omgekeerde richting is mogelijk."],
        ["Bij de rest van de deelnemers is er geen samenhang", "De verklaarde variantie gaat over spreiding, niet over een deel van de deelnemers."]]),
    ],
    explanation: "r² geeft het deel van de variantie dat lineair samenhangt met de voorspeller. Het teken van r verdwijnt door het kwadraat en een oorzaak volgt er niet uit.",
  };
};

export const toetsen: [DoelRij, Opgave[]][] = [
  [["standaardfout", 4, "standaardfout", "Standaardfout", "Standaardfout van het gemiddelde", ["SE", "SEM", "standard error"], ["intervallen", "rekenen"], BRON], [
    {
      modeId: "07", difficulty: 2, stem: "Bereken hoe nauwkeurig het steekproefgemiddelde het populatiegemiddelde schat.", context: FICTIEF,
      table: tabel("Bloeddruk in een steekproef", ["Gegeven", "Waarde"], [["Gemiddelde onderdruk (mmHg)", 84], ["Standaarddeviatie (mmHg)", 12], ["Aantal deelnemers", 36], ["Gemiddelde leeftijd (jaar)", 47]]),
      steps: [
        gegevens("Kies de gegevens die je nodig hebt.", ["Standaarddeviatie", "Aantal deelnemers"], [["Gemiddelde onderdruk", "De standaardfout hangt niet af van de hoogte van het gemiddelde."], ["Gemiddelde leeftijd", "De leeftijd speelt in deze berekening geen rol."]]),
        getal("uitkomst", "Bereken de standaardfout.", 12 / Math.sqrt(36), "mmHg", 1, "Deel de standaarddeviatie door de wortel uit het aantal: √36 = 6."),
        keuze("uitleg", "Hoeveel deelnemers heb je nodig voor een half zo grote standaardfout?", "144", [["72", "Het aantal staat onder een wortel. Twee keer zoveel deelnemers is niet genoeg."], ["18", "Met minder deelnemers wordt de standaardfout groter."]]),
      ],
      explanation: "De standaardfout is s / √n. Voor een twee keer zo nauwkeurige schatting heb je vier keer zoveel deelnemers nodig.",
    },
    {
      modeId: "06", difficulty: 2, stem: "De grafiek toont de standaardfout van een gemiddelde bij verschillende steekproefgroottes. De standaarddeviatie is steeds 20 mmHg.", context: "Berekend met standaardfout = standaarddeviatie / √aantal.",
      figures: [figuur("se", "Standaardfout en steekproefgrootte", ["Aantal deelnemers", "", 0, 200, 40], ["Standaardfout", "mmHg", 0, 10, 1], [{ id: "s", label: "Standaardfout", points: reeks((n) => 20 / Math.sqrt(n), 4, 200, 196) }])],
      steps: [
        aflezen("punt", "Zet de aflezer op het aantal deelnemers waarbij de standaardfout 2 mmHg is.", "se", 100, 8, "Zoek 2 mmHg op de verticale as en ga horizontaal naar de curve."),
        getal("uitkomst", "Bereken de standaardfout bij 25 deelnemers.", 20 / 5, "mmHg", 1, "Deel 20 mmHg door √25."),
        keuze("uitleg", "Wat gebeurt er met de standaarddeviatie als je meer mensen meet?", "Die blijft naar verwachting ongeveer gelijk", [["Die daalt net zo snel als de standaardfout", "De spreiding tussen personen verandert niet door meer mensen te meten."], ["Die stijgt met de wortel uit het aantal", "De standaarddeviatie schat een vaste eigenschap van de populatie."]]),
      ],
      explanation: "De standaarddeviatie beschrijft de spreiding tussen personen. De standaardfout beschrijft de onzekerheid van het gemiddelde en daalt met de wortel uit het aantal.",
    },
  ]],

  [["bi-gemiddelde", 4, "betrouwbaarheid", "Betrouwbaarheidsinterval", "Betrouwbaarheidsinterval van een gemiddelde", ["95%-betrouwbaarheidsinterval", "95%-BI"], ["intervallen", "rekenen"], BRON], [
    biGemiddelde("de gemiddelde bovendruk", "mmHg", 128, 15, 100, 1, ["Hoogste meting (mmHg)", 171]), biGemiddelde("de gemiddelde slaapduur", "uur", 7.2, 1.6, 64, 2, ["Kortste slaapduur (uur)", 3.5]),
  ]],

  [["bi-verschil", 4, "betrouwbaarheid", "Betrouwbaarheidsinterval", "Betrouwbaarheidsinterval van een verschil", ["interval van een verschil", "forestplot lezen"], ["intervallen", "grafiek"], BRON], [
    {
      modeId: "06", difficulty: 2, stem: "Drie fictieve onderzoeken vergelijken een leefstijladvies met gewone zorg. De grafiek toont per onderzoek het verschil in bovendruk (advies min gewone zorg) met het 95%-betrouwbaarheidsinterval.",
      context: "De lange lijn is het interval, het streepje in het midden is het gevonden verschil. Een negatief verschil betekent een lagere bloeddruk in de adviesgroep. De verticale plaats onderscheidt alleen de onderzoeken: A boven, B midden, C onder.",
      figures: [figuur("forest", "Verschil in bovendruk per onderzoek", ["Verschil", "mmHg", -10, 6, 2], ["Plaats in de tekening", "", 0, 4, 1], [
        { id: "nul", label: "Geen verschil", points: [[0, 0], [0, 4]], dashed: true }, ...[studies[1], studies[0], studies[2]].map((s) => ({ id: s.id, label: `Onderzoek ${s.id.toUpperCase()}`, points: interval(s.lo, s.d, s.hi, s.h) }))])],
      steps: [
        aflezen("interval", "Begrens het betrouwbaarheidsinterval van onderzoek B.", "forest", [studies[1].lo, studies[1].hi], 0.4, "Neem de twee uiteinden van de middelste lijn."),
        keuze("nul", "Bij welke onderzoeken ligt 'geen verschil' buiten het interval?", "Alleen bij B", [["Alleen bij A", "Het interval van A loopt net over de nullijn heen."], ["Bij A en B", "Het interval van A bevat ook kleine positieve waarden."], ["Bij alle drie", "De intervallen van A en C bevatten nul."]]),
        keuze("uitleg", "Wat mag je over onderzoek A zeggen?", "De gegevens passen bij een daling, maar ook bij geen verschil", [["Het advies werkt niet", "Een interval met nul bewijst geen gelijkheid. Ook een daling van enkele mmHg past erbij."], ["Het advies werkt bij alle deelnemers", "Het interval gaat over het gemiddelde verschil, niet over elke deelnemer."]]),
      ],
      explanation: "Het interval toont welke verschillen goed bij de gegevens passen. Ligt nul erin, dan is geen verschil een van de mogelijkheden, maar niet bewezen.",
    },
    {
      modeId: "07", difficulty: 3, stem: "Bereken het 95%-betrouwbaarheidsinterval van het verschil in pijnscore (behandeling min controle).", context: `${FICTIEF} Pijnscore van 0 tot 100, lager is beter. Gebruik de factor 1,96.`,
      table: tabel("Resultaten na zes weken", ["Gegeven", "Waarde"], [["Gemiddelde in de behandelgroep", 38], ["Gemiddelde in de controlegroep", 42], ["Standaardfout van het verschil", 1.5], ["Aantal deelnemers in totaal", 240]]),
      steps: [
        getal("verschil", "Bereken het verschil (behandeling min controle).", 38 - 42, "punten", 0, "Trek de controlegroep af van de behandelgroep en behoud het minteken."),
        getal("onder", "Bereken de ondergrens van het interval.", -4 - 1.96 * 1.5, "punten", 1, "Trek 1,96 · 1,5 af van het verschil. De standaardfout is al gegeven, dus het aantal heb je niet nodig."),
        getal("boven", "Bereken de bovengrens van het interval.", -4 + 1.96 * 1.5, "punten", 1, "Tel 1,96 · 1,5 op bij het verschil."),
        keuze("uitleg", "Welke conclusie past hierbij?", "Alle waarden in het interval wijzen op minder pijn in de behandelgroep", [["Het interval bevat nul, dus er is geen verschil aangetoond", "Beide grenzen zijn negatief. Nul ligt er dus buiten."], ["Elke behandelde patiënt heeft ongeveer 4 punten minder pijn", "Het verschil is een gemiddelde over groepen."], ["De behandeling heeft zeker een belangrijk effect", "De bovengrens ligt dicht bij nul. Of het effect belangrijk is, vraagt een aparte afweging."]]),
      ],
      explanation: "Het interval loopt van −6,9 tot −1,1 en bevat nul niet. Het zegt iets over het gemiddelde verschil en nog niet of dat voor patiënten belangrijk is.",
    },
  ]],

  [["t-toets", 5, "toetsen", "Toetsen", "Toetsingsgrootheid van een t-toets", ["t-waarde", "t-toets voor één steekproef"], ["toetsen", "rekenen"], BRON], [
    toets("de gemiddelde hartslag", "slagen/min", 74, 70, 10, 25, 2.06), toets("de gemiddelde glucosewaarde", "mmol/L", 5.6, 5, 1.2, 36, 2.03),
  ]],

  [["p-waarde", 5, "p-waarde", "P-waarde", "Betekenis van een p-waarde", ["overschrijdingskans"], ["toetsen"], BRON], [
    {
      modeId: "06", difficulty: 2, stem: "De grafiek toont de tweezijdige p-waarde bij elke uitkomst van een z-toets.", context: "Berekend met de standaardnormale verdeling. Het significantieniveau is 0,05.",
      figures: [figuur("p", "P-waarde en toetsuitkomst", ["Toetsuitkomst z", "", 0, 4, 0.5], ["P-waarde", "", 0, 0.5, 0.05], [{ id: "p", label: "Tweezijdige p-waarde", points: reeks(tweezijdig, 0.7, 4, 132) }, { id: "alfa", label: "Significantieniveau", points: [[0, 0.05], [4, 0.05]], dashed: true }])],
      steps: [
        aflezen("grens", "Zet de aflezer op de kleinste z waarbij het resultaat significant is.", "p", 1.96, 0.12, "Zoek het punt waar de curve de stippellijn kruist."),
        keuze("besluit", "Een onderzoek vindt z = 1,5. Wat geldt?", "De p-waarde is groter dan 0,05", [["De p-waarde is kleiner dan 0,05", "Bij z = 1,5 ligt de curve boven de stippellijn."], ["De p-waarde is precies 0,05", "Dat geldt alleen bij het snijpunt."]]),
        keuze("uitleg", "Wat betekent een p-waarde van 0,03?", "Als de nulhypothese klopt, is de kans op een minstens zo extreem resultaat 3%", [
          ["De kans dat de nulhypothese klopt, is 3%", "De p-waarde is berekend onder de aanname dat de nulhypothese klopt. Zij is dus niet de kans daarop."],
          ["De kans dat het gevonden effect echt is, is 97%", "Een toets geeft geen kans dat een effect echt is."], ["Het effect is klein, namelijk 3%", "De p-waarde meet geen effectgrootte."]]),
      ],
      explanation: "Een p-waarde gaat uit van de nulhypothese en geeft de kans op een resultaat dat minstens zo ver afwijkt. Zij is geen kans op de nulhypothese en geen effectgrootte.",
    },
    {
      modeId: "07", difficulty: 3, stem: "Een onderzoek vindt een verschil van 6 punten tussen twee groepen. Je schat de p-waarde door de groepslabels 1000 keer willekeurig te verdelen.", context: `${FICTIEF} Bij willekeurige labels klopt de nulhypothese. Schat de tweezijdige p-waarde als het aandeel verdelingen met een minstens zo groot verschil, in welke richting dan ook. Significantieniveau 0,05.`,
      table: tabel("Verschil bij 1000 willekeurige verdelingen", ["Verschil", "Aantal verdelingen"], [["−6 punten of lager", 11], ["tussen −6 en 0 punten", 485], ["0 tot 6 punten", 497], ["6 punten of hoger", 7]]),
      steps: [
        getal("teller", "Bij hoeveel verdelingen was het verschil minstens zo groot als gevonden, in welke richting dan ook?", 11 + 7, "verdelingen", 0, "Tel beide uiterste rijen op, want de toets is tweezijdig."),
        getal("p", "Schat de p-waarde.", (11 + 7) / 1000, "zonder eenheid", 3, "Deel het aantal uit de vorige stap door alle 1000 verdelingen."),
        keuze("besluit", "Wat besluit je?", "Ik verwerp de nulhypothese", [["Ik verwerp de nulhypothese niet", "De geschatte p-waarde is kleiner dan 0,05."], ["Ik kan niets besluiten zonder normale verdeling", "Deze methode maakt juist geen gebruik van een normale verdeling."]]),
      ],
      explanation: "De p-waarde is het aandeel resultaten onder de nulhypothese dat minstens zo extreem is. Tweezijdig tellen beide uiteinden mee: 18 van de 1000.",
    },
  ]],

  [["power", 5, "fouten", "Fouten en onderscheidingsvermogen", "Onderscheidingsvermogen en fouten van de eerste en tweede soort", ["power", "type I-fout", "type II-fout"], ["toetsen", "grafiek"], BRON], [
    {
      modeId: "06", difficulty: 3, stem: "Je plant een onderzoek met twee even grote groepen. De grafiek toont de kans om een echt verschil van 5 mmHg aan te tonen.", context: "Berekend met een tweezijdige z-toets, standaarddeviatie 10 mmHg en significantieniveau 5%.",
      figures: [figuur("power", "Kans op een significant resultaat", ["Deelnemers per groep", "", 0, 160, 20], ["Kans", "%", 0, 100, 10], [{ id: "p", label: "Onderscheidingsvermogen", points: reeks((n) => power(n, 5, 10) * 100, 2, 160, 158) }])],
      steps: [
        aflezen("punt", "Zet de aflezer op het aantal per groep dat een onderscheidingsvermogen van 80% geeft.", "power", N80, 5, "Zoek 80% op de verticale as en ga horizontaal naar de curve."),
        keuze("fout", "Hoe groot is bij dat aantal de kans dat je het echte verschil mist?", "20%", [["5%", "Dat is de kans op een significant resultaat als er geen verschil is."], ["80%", "Dat is de kans dat je het verschil wel aantoont."], ["95%", "Dat hoort bij het betrouwbaarheidsniveau."]]),
        keuze("uitleg", "Het echte verschil blijkt kleiner dan 5 mmHg. Wat gebeurt er met het onderscheidingsvermogen?", "Dat daalt bij hetzelfde aantal deelnemers", [["Dat stijgt bij hetzelfde aantal deelnemers", "Een klein verschil is juist moeilijker aan te tonen."], ["Dat blijft gelijk, want het niveau blijft 5%", "Het onderscheidingsvermogen hangt ook af van de grootte van het verschil."]]),
      ],
      explanation: "Onderscheidingsvermogen is de kans om een bestaand verschil aan te tonen. Het missen ervan is een fout van de tweede soort. Meer deelnemers of een groter verschil verhoogt het vermogen.",
    },
    {
      modeId: "07", difficulty: 2, stem: "In een computersimulatie is bekend of er een echt verschil bestaat. Bereken hoe vaak de toets het juiste antwoord geeft.", context: `${FICTIEF} Elk nagebootst onderzoek is getoetst met een significantieniveau van 5%.`,
      table: tabel("400 nagebootste onderzoeken", ["Werkelijkheid", "Significant", "Niet significant"], [["Echt verschil", 150, 50], ["Geen verschil", 10, 190]]),
      steps: [
        getal("power", "Bereken het onderscheidingsvermogen.", (150 / 200) * 100, "%", 0, "Neem alleen de 200 onderzoeken met een echt verschil als noemer."),
        getal("alfa", "Bij welk percentage van de onderzoeken zonder verschil was de toets toch significant?", (10 / 200) * 100, "%", 0, "Neem alleen de 200 onderzoeken zonder verschil als noemer."),
        keuze("naam", "Hoe heet een niet-significant resultaat terwijl er wel een verschil is?", "Fout van de tweede soort", [["Fout van de eerste soort", "Dat is een significant resultaat terwijl er geen verschil is."], ["Overschrijdingskans", "Dat is een andere naam voor de p-waarde."]]),
      ],
      explanation: "Beide kansen hebben een eigen noemer: de onderzoeken met een echt verschil en die zonder. Een gemist verschil is een fout van de tweede soort.",
    },
  ]],

  [["pearson", 6, "correlatie", "Correlatie", "Correlatiecoëfficiënt van Pearson", ["Pearson-correlatie", "r"], ["correlatie", "rekenen"], BRON], [
    samenhang("Training (uur per week)", "Conditie (score)", [1, 2, 3, 4, 5], [2, 4, 5, 4, 5], ["Lengte (cm)", [170, 182, 165, 177, 174]]),
    samenhang("Schermtijd (uur per dag)", "Slaapkwaliteit (score)", [2, 4, 6, 8, 10], [9, 8, 6, 5, 2], ["Leeftijd (jaar)", [21, 25, 19, 23, 22]]),
    {
      modeId: "06", difficulty: 2, stem: "De grafiek toont twee metingen bij acht personen. Elke top is één persoon.", context: `${FICTIEF} De correlatie over alle acht personen is ${nl(correlatie(uitbijter.x, uitbijter.y), 2)}.`,
      figures: [figuur("spreiding", "Meting 1 en meting 2", ["Meting 1", "punten", 0, 9, 1], ["Meting 2", "punten", 0, 10, 1], [{ id: "s", label: "Personen (top van elke lijn)", points: stelen(uitbijter.x, uitbijter.y, 0) }])],
      steps: [
        aflezen("punt", "Zet de aflezer op de persoon die niet past bij het patroon van de anderen.", "spreiding", 6, 0.4, "Volg de toppen van links naar rechts en zoek de persoon die uit de lijn valt."),
        keuze("effect", "Wat gebeurt er met r als deze meting een fout blijkt en vervalt?", "r komt dichter bij +1", [["r komt dichter bij 0", "De overige punten liggen juist bijna op een rechte lijn."], ["r wordt negatief", "De overige punten stijgen samen."], ["r verandert niet", "Eén afwijkend punt weegt in een kleine groep zwaar."]]),
      ],
      explanation: "De correlatie van Pearson is gevoelig voor uitschieters. Bekijk daarom altijd de grafiek en verwijder een punt alleen met een goede reden.",
    },
  ]],

  [["regressie", 6, "regressie", "Regressie", "Lineaire regressielijn gebruiken", ["regressielijn", "helling", "regressiecoëfficiënt"], ["correlatie", "grafiek"], BRON], [
    {
      modeId: "06", difficulty: 2, stem: "De grafiek toont leeftijd en bovendruk van vijf personen, met de berekende regressielijn.", context: `${FICTIEF} De top van elke verticale lijn is één persoon.`,
      figures: [figuur("lijn", "Leeftijd en bovendruk", ["Leeftijd", "jaar", 20, 80, 10], ["Bovendruk", "mmHg", 100, 150, 10], [
        { id: "r", label: "Regressielijn", points: reeks((x) => drukLijn.start + drukLijn.helling * x, 30, 70, 4) }, { id: "p", label: "Personen (top van elke lijn)", points: stelen(druk.x, druk.y, 100) }])],
      steps: [
        aflezen("punt", "Zet de aflezer op de leeftijd waarbij de lijn een bovendruk van 130 mmHg voorspelt.", "lijn", (130 - drukLijn.start) / drukLijn.helling, 2, "Zoek 130 mmHg op de verticale as en ga horizontaal naar de regressielijn, niet naar een persoon."),
        getal("helling", "Hoeveel mmHg stijgt de voorspelde bovendruk per 10 jaar?", drukLijn.helling * 10, "mmHg", 0, "Lees de lijn af op 30 en 70 jaar, neem het verschil en deel door 4.", { tolerance: 1, rounding: "Rond af op een hele mmHg. Een afleesfout van 1 mmHg telt nog goed." }),
        keuze("uitleg", "Wat zegt de helling?", "Het gemiddelde verschil in bovendruk tussen personen die 10 jaar in leeftijd verschillen", [["Hoe sterk de bloeddruk van elke persoon in 10 jaar stijgt", "Er is per persoon maar één keer gemeten. Verandering in de tijd is niet onderzocht."], ["Hoe dicht de punten bij de lijn liggen", "Dat drukt de correlatie uit, niet de helling."]]),
      ],
      explanation: "De regressielijn geeft de gemiddelde uitkomst bij elke waarde van de voorspeller. De helling is een gemiddeld verschil en bij een momentopname geen verandering per persoon.",
    },
    {
      modeId: "07", difficulty: 3, stem: "Bepaal de regressielijn van effect op dosis en gebruik haar voor een voorspelling.", context: `${FICTIEF} Gemiddelde dosis ${nl(gemiddelde(dosis.x))} mg en gemiddeld effect ${nl(gemiddelde(dosis.y))} punten. Som van de producten van de afwijkingen: 42. Som van de gekwadrateerde afwijkingen: 20 voor dosis en 90 voor effect.`,
      table: tabel("Proef met vier doses", ["Proef", "Dosis (mg)", "Effect (punten)"], dosis.x.map((v, i) => [i + 1, v, dosis.y[i]])),
      steps: [
        getal("helling", "Bereken de helling.", dosisLijn.helling, "punten per mg", 1, "Deel de som van de producten door de kwadratensom van de dosis, niet door die van het effect."),
        getal("start", "Bereken het startgetal van de lijn (het voorspelde effect bij dosis 0).", dosisLijn.start, "punten", 1, "De lijn gaat door de twee gemiddelden: gemiddeld effect min helling · gemiddelde dosis."),
        getal("voorspelling", "Voorspel het effect bij 7 mg.", dosisLijn.start + dosisLijn.helling * 7, "punten", 1, "Vul 7 in: startgetal plus helling · 7."),
        keuze("uitleg", "Mag je met deze lijn het effect bij 30 mg voorspellen?", "Nee, dat ligt ver buiten de gemeten doses", [["Ja, een rechte lijn loopt altijd door", "De gemeten doses lopen van 2 tot 8 mg. Daarbuiten is het verband onbekend."], ["Ja, zolang de correlatie hoog is", "Een hoge correlatie geldt alleen voor het gemeten gebied."]]),
      ],
      explanation: "De helling is de som van de producten gedeeld door de kwadratensom van de voorspeller. De lijn gaat door beide gemiddelden en is alleen bruikbaar binnen het gemeten gebied.",
    },
  ]],

  [["verklaarde-variantie", 6, "correlatie", "Correlatie", "Verklaarde variantie en oorzaak", ["R-kwadraat", "determinatiecoëfficiënt"], ["correlatie"], BRON], [
    verklaard([["stappen per dag en conditie", 0.6], ["leeftijd en conditie", -0.45], ["lengte en longinhoud", 0.7]], 0, "36% van de variantie in conditie hangt lineair samen met het aantal stappen"),
    verklaard([["slaapduur en alertheid", 0.5], ["slaapduur en reactietijd", -0.8], ["koffie en alertheid", 0.3]], 1, "64% van de variantie in reactietijd hangt lineair samen met de slaapduur"),
  ]],
];
