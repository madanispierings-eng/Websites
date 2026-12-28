import { aflezen, figuur, getal, keuze, nl, voorspel, type DoelRij, type Opgave } from "./bouw";
import { diffusietijd, fick, membraan, nernst, reeks, rustpotentiaal, tweeRuimten, type Geleiding, type Punt } from "./model";

/** Diffusie (gebied 3) en Membraanpotentiaal (gebied 5). */

const BRON = ["openstax-ap2e", "boron", "eigen-berekening"];
const FICK = "Wet van Fick: nettoflux = D · A · concentratieverschil / dikte. Het model geldt voor passieve diffusie bij een vaste gradiënt.";
const MIN = "Een stijging betekent hier: minder negatief of positiever.";

const gradient = (binnen: number, K: number, van: number, naar: number): Opgave => {
  const J = (c: number) => K * (c - binnen);
  const op = naar > van;
  return {
    modeId: "03", difficulty: 2, stem: `Een ongeladen stof gaat passief door een membraan. Binnen is de concentratie ${binnen} mmol/L. Buiten gaat de concentratie van ${van} naar ${naar} mmol/L.`,
    context: `Constant blijven: de concentratie binnen, het oppervlak, de dikte en de diffusiecoëfficiënt. Samen geven de laatste drie een factor D · A / dikte = ${nl(K, 1)} L/min. ${FICK}`,
    figures: [figuur("flux", "Nettoflux bij verschillende buitenconcentraties", ["Concentratie buiten", "mmol/L", 0, 20, 2], ["Nettoflux in", "mmol/min", -8, 8, 2], [
      { id: "nul", label: "Geen nettoflux", points: [[0, 0], [20, 0]], dashed: true }, { id: "j", label: "Nettoflux", points: reeks(J, 0, 20, 20), after: "voorspelling" }])],
    steps: [
      voorspel("voorspelling", "Vergelijk de nieuwe situatie met de oude.", [
        ["Nettoflux naar binnen", op ? "up" : "down", op ? "Het concentratieverschil van buiten naar binnen wordt groter." : "Het concentratieverschil van buiten naar binnen wordt kleiner."],
        ["Diffusiecoëfficiënt van de stof", "same", "De diffusiecoëfficiënt hangt af van stof, medium en temperatuur, niet van het concentratieverschil."],
      ], "Je voorspelling staat vast. De doorgerekende lijn is nu zichtbaar."),
      aflezen("punt", "Zet de aflezer op de buitenconcentratie waarbij de nettoflux nul is.", "flux", binnen, 0.5, "Zoek het snijpunt van de lijn met de stippellijn."),
      getal("uitkomst", `Bereken de nettoflux naar binnen bij ${naar} mmol/L buiten.`, J(naar), "mmol/min", 1, `Neem eerst het verschil: ${naar} min ${binnen} mmol/L. Vermenigvuldig dat met ${nl(K, 1)} L/min.`),
    ],
    explanation: "De nettoflux is evenredig met het concentratieverschil en is nul bij gelijke concentraties. Oppervlak, dikte en diffusiecoëfficiënt waren constant.",
  };
};

const dikteFiguur = (J1: number, na?: string) => figuur("dikte", "Nettoflux en membraandikte", ["Dikte", "µm", 0, 4, 0.5], ["Nettoflux", "% van de start", 0, 200, 25], [
  { id: "start", label: "Uitgangswaarde", points: [[0, 100], [4, 100]], dashed: true },
  { id: "j", label: "Nettoflux", points: reeks((d) => fick(J1, 1, 100, d), J1 / 2, 4), after: na }]);

const ruimten = (c1: number, c2: number, half: number, tot: number, mode: "03" | "06"): Opgave => {
  const k = Math.LN2 / half;
  const m = (c1 + c2) / 2;
  const after = mode === "03" ? "voorspelling" : undefined;
  return {
    modeId: mode, difficulty: 2, stem: `Twee even grote bakken zijn gescheiden door een membraan. Bak A start met ${c1} mmol/L glucose, bak B met ${c2} mmol/L. De stof diffundeert passief.`,
    context: "Constant blijven: beide volumes, het membraan en de totale hoeveelheid glucose. Beide bakken zijn goed gemengd. Het concentratieverschil dooft exponentieel uit, met een gekozen snelheid.",
    figures: [figuur("bakken", "Concentratie in beide bakken", ["Tijd", "min", 0, tot, tot / 6], ["Concentratie", "mmol/L", 0, 16, 2], [
      { id: "a", label: "Bak A", points: reeks((t) => tweeRuimten(c1, c2, k, t)[0], 0, tot), after }, { id: "b", label: "Bak B", points: reeks((t) => tweeRuimten(c1, c2, k, t)[1], 0, tot), after }])],
    steps: [
      ...(mode === "03" ? [voorspel("voorspelling", "Vergelijk de toestand na lange tijd met de start.", [
        ["Concentratie in bak A", "down", "Netto gaat er stof van de hoge naar de lage concentratie."],
        ["Concentratie in bak B", "up", "Bak B ontvangt netto stof uit bak A."],
        ["Totale hoeveelheid glucose", "same", "Er verdwijnt niets en er komt niets bij."],
      ], "Je voorspelling staat vast. De doorgerekende curven zijn nu zichtbaar.")] : []),
      aflezen("tijdstip", `Zet de aflezer op het tijdstip waarop het verschil tussen de bakken is gehalveerd tot ${nl((c1 - c2) / 2)} mmol/L.`, "bakken", half, tot / 40, "Meet de verticale afstand tussen beide curven, niet de daling van één curve tot de helft."),
      getal("uitkomst", "Bereken de eindconcentratie in beide bakken.", m, "mmol/L", 0, "Bij gelijke volumes is de eindconcentratie het gemiddelde van beide beginconcentraties."),
      keuze("conclusie", "Wat gebeurt er met de moleculen in het evenwicht?", "Ze bewegen in beide richtingen even vaak door het membraan", [
        ["Ze bewegen niet meer door het membraan", "De warmtebeweging gaat door. Alleen de nettoflux is nul."],
        ["Ze bewegen alleen nog van bak A naar bak B", "Dan zouden de concentraties weer uit elkaar lopen."],
        ["Ze hopen zich op in het membraan zelf", "Dat zit niet in dit scenario. De totale hoeveelheid blijft in de bakken."],
      ]),
    ],
    explanation: "Diffusie vermindert het verschil tot de concentraties gelijk zijn. Daarna gaan er in beide richtingen evenveel moleculen en is de nettoflux nul. Volumes en totale hoeveelheid waren constant.",
  };
};

const weg = (D: number, doel: number, ver: number): Opgave => ({
  modeId: "03", difficulty: 2, stem: `Een klein molecuul diffundeert in water. Je vergelijkt een afstand van 10 µm met een afstand van 20 µm.`,
  context: `Constant blijven: de temperatuur, het medium en de diffusiecoëfficiënt (${D} µm²/s). Schatting voor diffusie in één richting: tijd = afstand² / (2 · D).`,
  figures: [figuur("tijd", "Diffusietijd en afstand", ["Afstand", "µm", 0, 40, 5], ["Tijd", "s", 0, 2, 0.25], [
    { id: "start", label: "Tijd bij 10 µm", points: [[0, diffusietijd(10, D)], [40, diffusietijd(10, D)]], dashed: true },
    { id: "t", label: "Diffusietijd", points: reeks((x) => diffusietijd(x, D), 0, 40), after: "voorspelling" }])],
  steps: [
    voorspel("voorspelling", "Vergelijk 20 µm met 10 µm.", [
      ["Benodigde tijd", "up", "Over een grotere afstand duurt diffusie langer."],
      ["Gemiddelde snelheid (afstand gedeeld door tijd)", "down", "De tijd groeit sneller dan de afstand, dus netto schiet het molecuul per seconde minder op."],
    ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
    aflezen("punt", `Zet de aflezer op de afstand waarbij de diffusietijd ${nl(diffusietijd(doel, D), 2)} s is.`, "tijd", doel, 1.5, "Zoek de tijd op de verticale as en ga horizontaal naar de curve."),
    getal("uitkomst", `Bereken de diffusietijd over ${ver} µm.`, diffusietijd(ver, D), "s", 0, "Kwadrateer de afstand voordat je deelt door 2 · D.", { altUnits: [{ unit: "ms", factor: 0.001 }, { unit: "min", factor: 60 }] }),
  ],
  explanation: "De diffusietijd groeit met het kwadraat van de afstand. Diffusie werkt daarom goed over micrometers en slecht over millimeters. D was constant.",
});

const kaliumCurve = (binnen: number, na: string) => figuur("ek", "Evenwichtspotentiaal van kalium", ["Kalium buiten de cel", "mmol/L", 0, 20, 2], ["Evenwichtspotentiaal", "mV", -140, -40, 20], [
  { id: "e", label: "Berekend volgens Nernst", points: reeks((c) => nernst(c, binnen, 1), 1, 20), after: na }]);
const NERNST_TEKST = "Vergelijking van Nernst bij 37 °C: E = (61,5 mV / z) · log₁₀(concentratie buiten / concentratie binnen).";
const mv = { altUnits: [{ unit: "V", factor: 1000 }] };
const kalium = (binnen: number, van: number, naar: number, E: number): Opgave => ({
  modeId: "03", difficulty: 2, stem: `Kalium in de cel is ${binnen} mmol/L. Buiten de cel gaat kalium van ${van} naar ${naar} mmol/L.`,
  context: `Constant blijven: kalium in de cel, de temperatuur en de lading (z = +1). ${NERNST_TEKST}`,
  figures: [kaliumCurve(binnen, "voorspelling")],
  steps: [
    voorspel("voorspelling", `Vergelijk ${naar} met ${van} mmol/L buiten de cel. ${MIN}`, [
      ["Evenwichtspotentiaal van kalium", naar > van ? "up" : "down", "De verhouding buiten/binnen bepaalt de potentiaal. Hoe dichter die bij 1 ligt, hoe dichter de potentiaal bij 0 mV ligt."],
      ["Uitwaartse concentratiegradiënt van kalium", naar > van ? "down" : "up", "Kijk naar het verschil tussen binnen en buiten."],
    ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
    aflezen("punt", `Zet de aflezer op de buitenconcentratie waarbij de evenwichtspotentiaal ${nl(E)} mV is.`, "ek", binnen * 10 ** (E / 61.5), 0.6, "Zoek de potentiaal op de verticale as en ga horizontaal naar de curve."),
    getal("uitkomst", `Bereken de evenwichtspotentiaal bij ${naar} mmol/L buiten de cel.`, nernst(naar, binnen, 1), "mV", 0, "Neem de logaritme van buiten gedeeld door binnen. Bij een verhouding kleiner dan 1 is de uitkomst negatief.", mv),
  ],
  explanation: `${naar > van ? "Meer kalium buiten de cel verkleint de gradiënt en maakt de evenwichtspotentiaal van kalium minder negatief." : "Minder kalium buiten de cel vergroot de gradiënt en maakt de evenwichtspotentiaal van kalium negatiever."} Kalium in de cel, temperatuur en lading waren constant.`,
});

const K = (g: number): Geleiding => ({ g, E: -90 });
const Na = (g: number): Geleiding => ({ g, E: 60 });
const RUST = "Vm = (gK · EK + gNa · ENa) / (gK + gNa), met EK = −90 mV en ENa = +60 mV. Chloride en de natrium-kaliumpomp doen in dit model niet mee, en er zijn geen spanningsafhankelijke kanalen.";
const sprong = (gK: [number, number], gNa: [number, number]): Opgave => {
  const V0 = rustpotentiaal([K(gK[0]), Na(gNa[0])]);
  const nieuw = [K(gK[1]), Na(gNa[1])];
  const eind = rustpotentiaal(nieuw);
  const op = eind > V0;
  const ion = gK[0] === gK[1] ? "natrium" : "kalium";
  const [g0, g1] = ion === "natrium" ? gNa : gK;
  const half = Math.LN2 / (gK[1] + gNa[1]);
  return {
    modeId: "03", difficulty: 3, stem: `Een membraan is doorlaatbaar voor kalium en natrium. Op tijdstip 0 gaat de geleidbaarheid voor ${ion} van ${nl(g0, 2)} naar ${nl(g1, 2)} mS/cm².`,
    context: `Constant blijven: de concentraties, EK, ENa, de membraancapaciteit (1 µF/cm²) en ${ion === "natrium" ? `gK (${nl(gK[0], 2)} mS/cm²)` : `gNa (${nl(gNa[0], 2)} mS/cm²)`}. ${RUST}`,
    figures: [figuur("vm", "Membraanpotentiaal na de verandering", ["Tijd", "ms", -2, 10, 2], ["Membraanpotentiaal", "mV", -100, -40, 10], [
      { id: "ref", label: "Uitgangswaarde", points: [[-2, V0], [10, V0]] as Punt[], dashed: true },
      { id: "v", label: "Membraanpotentiaal", points: reeks((t) => membraan(V0, nieuw, 1, t), -2, 10, 240), after: "voorspelling" }])],
    steps: [
      voorspel("voorspelling", `Vergelijk de nieuwe evenwichtstoestand met de oude. ${MIN}`, [
        ["Membraanpotentiaal", op ? "up" : "down", `De potentiaal schuift naar de evenwichtspotentiaal van ${ion}, want de membraan is daar relatief doorlaatbaarder voor geworden.`],
        ["Evenwichtspotentiaal van kalium", "same", "Die hangt af van de concentraties, en die bleven gelijk."],
      ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
      aflezen("tijdstip", "Zet de aflezer op het tijdstip waarop de helft van de verandering bereikt is.", "vm", half, 0.5, "Bepaal de eindwaarde rechts in de grafiek en zoek het punt halverwege tussen begin en eind."),
      getal("uitkomst", "Bereken de nieuwe membraanpotentiaal.", eind, "mV", 0, "Weeg elke evenwichtspotentiaal met zijn eigen geleidbaarheid en deel door de som van beide geleidbaarheden.", mv),
    ],
    explanation: "De membraanpotentiaal is een gewogen gemiddelde. Het ion met de grootste geleidbaarheid trekt de potentiaal het sterkst naar zijn eigen evenwichtspotentiaal. De concentraties waren constant.",
  };
};

const stroom = (E: number, V: number, ion: string, naam: string, xMin: number, xMax: number): Opgave => ({
  modeId: "06", difficulty: 3, stem: "De grafiek toont de stroom van één soort positief ion door een membraan bij verschillende membraanpotentialen. Een positieve stroom betekent dat positieve lading de cel uit gaat.",
  context: "Constant blijven: de ionconcentraties en de geleidbaarheid van 0,1 mS/cm². Model: stroom = geleidbaarheid · (membraanpotentiaal − evenwichtspotentiaal).",
  figures: [figuur("iv", "Stroom en membraanpotentiaal", ["Membraanpotentiaal", "mV", xMin, xMax, 40], ["Stroom", "µA/cm²", -20, 20, 5], [
    { id: "nul", label: "Geen nettostroom", points: [[xMin, 0], [xMax, 0]], dashed: true }, { id: "i", label: "Ionstroom", points: reeks((v) => 0.1 * (v - E), xMin, xMax, 20) }])],
  steps: [
    aflezen("punt", "Zet de aflezer op de evenwichtspotentiaal van dit ion.", "iv", E, 3, "Bij de evenwichtspotentiaal is de nettostroom nul. Zoek dus het snijpunt met de stippellijn."),
    getal("kracht", `Bereken de drijvende kracht (membraanpotentiaal − evenwichtspotentiaal) bij een membraanpotentiaal van ${nl(V)} mV.`, V - E, "mV", 0, "Trek de evenwichtspotentiaal af van de membraanpotentiaal en let op de mintekens.", { tolerance: 3, rounding: "Rond af op een hele mV. Een afleesfout van 3 mV telt nog goed." }),
    keuze("richting", `Welke kant gaat dit ion netto op bij ${nl(V)} mV?`, V > E ? "De cel uit" : "De cel in", [
      [V > E ? "De cel in" : "De cel uit", V > E ? "De drijvende kracht is positief. Een positief ion gaat dan naar buiten." : "De drijvende kracht is negatief. Een positief ion gaat dan naar binnen."],
      ["Geen van beide", "Dat geldt alleen precies op de evenwichtspotentiaal."],
    ]),
    keuze("ion", "Welk ion past bij de afgelezen evenwichtspotentiaal in een gewone zenuwcel?", naam, [
      [ion === "K" ? "Natrium" : "Kalium", ion === "K" ? "Natrium heeft buiten de hoogste concentratie en een positieve evenwichtspotentiaal." : "Kalium heeft binnen de hoogste concentratie en een negatieve evenwichtspotentiaal."],
      ["Chloride", "Chloride is een negatief ion. De opgave gaat over een positief ion."],
    ]),
  ],
  explanation: "De stroom is nul bij de evenwichtspotentiaal. Het teken van membraanpotentiaal min evenwichtspotentiaal geeft de richting: positief betekent voor een positief ion naar buiten.",
});

export const transport: [DoelRij, Opgave[]][] = [
  [["concentratieverschil", 3, "fick", "Wet van Fick", "Nettoflux en concentratieverschil", ["wet van Fick", "concentratiegradiënt"], ["diffusie"], BRON], [
    gradient(4, 0.5, 6, 12), gradient(9, 0.4, 16, 11),
    {
      modeId: "03", difficulty: 1, stem: "Buiten een membraan is de concentratie van een ongeladen stof 20 mmol/L en binnen 8 mmol/L. De concentratie binnen stijgt naar 14 mmol/L.",
      context: `Constant blijven: de concentratie buiten en de factor D · A / dikte van 0,3 L/min. ${FICK}`,
      steps: [
        voorspel("voorspelling", "Vergelijk de nieuwe situatie met de oude.", [
          ["Nettoflux naar binnen", "down", "Het verschil daalt van 12 naar 6 mmol/L, dus de nettoflux halveert."],
          ["Oppervlak van het membraan", "same", "Het oppervlak staat vast in dit scenario."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken de nettoflux in de oude situatie, met 8 mmol/L binnen.", fick(0.3, 1, 12, 1), "mmol/min", 1, "Vermenigvuldig het concentratieverschil van 12 mmol/L met 0,3 L/min."),
      ],
      explanation: "De nettoflux volgt het verschil tussen beide kanten, niet de concentratie aan één kant.",
    },
  ]],

  [["dikte-oppervlak", 3, "fick", "Wet van Fick", "Invloed van oppervlak en dikte op diffusie", ["diffusieafstand", "diffusieoppervlak"], ["diffusie"], BRON], [
    {
      modeId: "03", difficulty: 2, stem: "Een membraan van 1,0 µm wordt dikker, tot 2,0 µm. De concentraties aan beide kanten veranderen niet.",
      context: `Constant blijven: het oppervlak, het concentratieverschil en de diffusiecoëfficiënt. ${FICK}`, figures: [dikteFiguur(1, "voorspelling")],
      steps: [
        voorspel("voorspelling", "Vergelijk 2,0 µm met 1,0 µm.", [
          ["Nettoflux", "down", "Dezelfde daling in concentratie wordt over een langere afstand verdeeld. De gradiënt is dus minder steil."],
          ["Concentratieverschil over het membraan", "same", "De concentraties aan beide kanten bleven gelijk."],
        ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
        aflezen("punt", "Zet de aflezer op de dikte waarbij de nettoflux 50% van de uitgangswaarde is.", "dikte", 2, 0.15, "Zoek 50% op de verticale as en ga horizontaal naar de curve."),
        getal("uitkomst", "Ook het oppervlak halveert, bij een dikte van 2,0 µm. Hoeveel procent van de oorspronkelijke nettoflux blijft er over?", fick(1, 0.5, 100, 2), "%", 0, "Beide veranderingen werken samen: vermenigvuldig de factor voor het oppervlak met de factor voor de dikte."),
      ],
      explanation: "De nettoflux is evenredig met het oppervlak en omgekeerd evenredig met de dikte. Halveert het oppervlak en verdubbelt de dikte, dan blijft een kwart over.",
    },
    {
      modeId: "06", difficulty: 2, stem: "De grafiek toont de berekende nettoflux door een membraan bij verschillende diktes. Bij 1,5 µm is de flux op 100% gesteld.",
      context: `Constant blijven: het oppervlak, het concentratieverschil en de diffusiecoëfficiënt. ${FICK}`, figures: [dikteFiguur(1.5)],
      steps: [
        aflezen("punt", "Zet de aflezer op de dikte waarbij de nettoflux 50% is.", "dikte", 3, 0.15, "Zoek 50% op de verticale as en ga horizontaal naar de curve."),
        keuze("conclusie", "Welk verband past bij deze curve?", "Dikte maal nettoflux is overal gelijk", [
          ["Dikte plus nettoflux is overal gelijk", "Dan zou de grafiek een rechte dalende lijn zijn."],
          ["Dikte gedeeld door nettoflux is overal gelijk", "Dan zou de nettoflux stijgen bij een grotere dikte."],
          ["De nettoflux hangt niet van de dikte af", "Dan zou de lijn horizontaal lopen."],
        ]),
      ],
      explanation: "Bij een omgekeerd evenredig verband geeft een twee keer zo grote dikte de helft van de flux. Het product blijft dan gelijk.",
    },
    {
      modeId: "03", difficulty: 2, stem: "Een uitwisselingsmembraan krijgt een 1,5 keer zo groot oppervlak, maar wordt ook 2 keer zo dik.",
      context: `Constant blijven: het concentratieverschil en de diffusiecoëfficiënt. ${FICK}`,
      steps: [
        voorspel("voorspelling", "Vergelijk met de oorspronkelijke situatie.", [
          ["Nettoflux", "down", "De verdubbelde dikte weegt zwaarder dan de toename van het oppervlak."],
          ["Diffusiecoëfficiënt", "same", "Stof, medium en temperatuur bleven gelijk."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Hoeveel procent van de oorspronkelijke nettoflux blijft er over?", fick(1, 1.5, 100, 2), "%", 0, "Deel de factor voor het oppervlak (1,5) door de factor voor de dikte (2)."),
      ],
      explanation: "De nettoflux verandert met de factor oppervlak gedeeld door dikte: 1,5 / 2 is 75%.",
    },
  ]],

  [["evenwicht", 3, "evenwicht", "Diffusie-evenwicht", "Diffusie-evenwicht tussen twee ruimten", ["dynamisch evenwicht", "evenwicht"], ["diffusie", "grafiek"], BRON], [
    ruimten(12, 4, 8, 60, "03"), ruimten(14, 2, 12, 90, "06"),
    {
      modeId: "03", difficulty: 3, stem: "Bak A bevat 3 liter met 12 mmol/L glucose. Bak B bevat 1 liter water zonder glucose. Het membraan ertussen laat alleen glucose door.",
      context: "Constant blijven: beide volumes en de totale hoeveelheid glucose. Er is geen waterverplaatsing. Wacht tot het evenwicht is bereikt.",
      steps: [
        voorspel("voorspelling", "Vergelijk het evenwicht met de start.", [
          ["Concentratie in bak A", "down", "Bak A verliest netto glucose."], ["Concentratie in bak B", "up", "Bak B ontvangt netto glucose."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken de eindconcentratie.", (3 * 12) / 4, "mmol/L", 0, "Neem niet het gewone gemiddelde. Deel de totale hoeveelheid (3 L · 12 mmol/L) door het totale volume (4 L)."),
      ],
      explanation: "In evenwicht zijn de concentraties gelijk, niet de hoeveelheden. Bij ongelijke volumes deel je de totale hoeveelheid door het totale volume.",
    },
  ]],

  [["diffusietijd", 3, "afstand", "Tijd en afstand", "Diffusietijd en afstand", ["kwadratisch verband", "diffusieafstand en tijd"], ["diffusie"], ["boron", "eigen-berekening"]], [
    weg(1000, 30, 200), weg(500, 25, 100),
    {
      modeId: "03", difficulty: 2, stem: "Door zwelling van het weefsel wordt de diffusieafstand 3 keer zo groot.",
      context: "Constant blijft: de diffusiecoëfficiënt. Schatting: tijd = afstand² / (2 · D).",
      steps: [
        voorspel("voorspelling", "Vergelijk met de oorspronkelijke afstand.", [
          ["Diffusietijd", "up", "Een grotere afstand kost meer tijd."], ["Diffusiecoëfficiënt", "same", "De eigenschappen van stof en medium zijn hier constant gehouden."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Hoeveel keer zo lang duurt diffusie over de nieuwe afstand?", 9, "keer", 0, "De afstand staat in het kwadraat."),
      ],
      explanation: "De tijd neemt toe met het kwadraat van de afstand: 3 keer zo ver duurt 9 keer zo lang.",
    },
  ]],

  [["nernst-kalium", 5, "nernst", "Evenwichtspotentiaal", "Evenwichtspotentiaal van kalium", ["Nernstpotentiaal van kalium", "EK"], ["membraanpotentiaal", "rekenen"], BRON], [
    kalium(140, 4, 8, -80), kalium(120, 6, 3, -70),
    {
      modeId: "03", difficulty: 3, stem: "Een cel verliest kalium. De concentratie in de cel daalt van 150 naar 100 mmol/L. Buiten de cel blijft kalium 5 mmol/L.",
      context: `Constant blijven: kalium buiten de cel en de temperatuur. ${NERNST_TEKST}`,
      steps: [
        voorspel("voorspelling", `Vergelijk met de oude situatie. ${MIN}`, [["Evenwichtspotentiaal van kalium", "up", "De verhouding buiten/binnen komt dichter bij 1, dus de potentiaal komt dichter bij 0 mV."]], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken de nieuwe evenwichtspotentiaal.", nernst(5, 100, 1), "mV", 0, "Neem log₁₀(5 / 100) en vermenigvuldig met 61,5 mV.", mv),
      ],
      explanation: "Een kleinere uitwaartse gradiënt van kalium heeft minder elektrische tegenkracht nodig. De evenwichtspotentiaal wordt dan minder negatief.",
    },
  ]],

  [["nernst-lading", 5, "nernst", "Evenwichtspotentiaal", "Invloed van lading en gradiënt op de evenwichtspotentiaal", ["valentie", "teken van de evenwichtspotentiaal"], ["membraanpotentiaal", "rekenen"], BRON], [
    {
      modeId: "03", difficulty: 2, stem: "Natrium is buiten de cel 144 mmol/L en binnen 12 mmol/L. In een proefopstelling halveer je het natrium buiten de cel tot 72 mmol/L.",
      context: `Constant blijven: natrium in de cel, de temperatuur en de lading (z = +1). ${NERNST_TEKST}`,
      steps: [
        voorspel("voorspelling", `Vergelijk met de oude situatie. ${MIN}`, [["Evenwichtspotentiaal van natrium", "down", "De verhouding buiten/binnen wordt kleiner, dus de potentiaal komt dichter bij 0 mV."]], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken de evenwichtspotentiaal in de oude situatie, met 144 mmol/L buiten.", nernst(144, 12, 1), "mV", 0, "Buiten gedeeld door binnen is 12. Bij een verhouding groter dan 1 en z = +1 is de uitkomst positief.", mv),
      ],
      explanation: "Bij een positief ion met de hoogste concentratie buiten is de evenwichtspotentiaal positief. Een kleinere gradiënt brengt die dichter bij 0 mV.",
    },
    {
      modeId: "03", difficulty: 3, stem: "Chloride is buiten de cel 110 mmol/L en binnen 10 mmol/L. De concentratie in de cel stijgt naar 20 mmol/L.",
      context: `Constant blijven: chloride buiten de cel en de temperatuur. Voor chloride is z = −1. ${NERNST_TEKST}`,
      steps: [
        voorspel("voorspelling", `Vergelijk met de oude situatie. ${MIN}`, [["Evenwichtspotentiaal van chloride", "up", "De gradiënt wordt kleiner, dus de negatieve potentiaal komt dichter bij 0 mV."]], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken de nieuwe evenwichtspotentiaal, met 20 mmol/L binnen.", nernst(110, 20, -1), "mV", 0, "Vergeet z = −1 niet: buiten/binnen is groter dan 1, maar de uitkomst wordt negatief.", mv),
      ],
      explanation: "Door de negatieve lading keert het teken om. Chloride heeft buiten de hoogste concentratie en toch een negatieve evenwichtspotentiaal.",
    },
    {
      modeId: "06", difficulty: 3, stem: "De grafiek toont de evenwichtspotentiaal van drie ionen, met lading +2, −1 en +1 in willekeurige volgorde. Op de horizontale as staat de logaritme van de concentratieverhouding.",
      context: `Constant blijft: de temperatuur van 37 °C. ${NERNST_TEKST}`,
      figures: [figuur("lading", "Evenwichtspotentiaal en concentratieverhouding", ["log₁₀(buiten / binnen)", "", -2, 2, 0.5], ["Evenwichtspotentiaal", "mV", -125, 125, 25],
        ([["a", 1], ["b", -1], ["c", 2]] as const).map(([id, z]) => ({ id, label: `Ion ${id.toUpperCase()}`, points: reeks((x) => nernst(10 ** x, 1, z), -2, 2, 8) })))],
      steps: [
        aflezen("punt", "Zet de aflezer op de waarde waarbij ion A een evenwichtspotentiaal van +50 mV heeft.", "lading", 50 / 61.5, 0.1, "Zoek +50 mV op de verticale as en ga horizontaal naar lijn A."),
        keuze("conclusie", "Welke lading heeft ion C?", "+2", [["+1", "Bij lading +1 hoort een helling van 61,5 mV per eenheid. Lijn C loopt half zo steil."], ["−1", "Bij een negatief ion daalt de lijn."]]),
      ],
      explanation: "De helling is 61,5 mV gedeeld door de lading. Lading +2 halveert de helling en een negatieve lading keert haar om.",
    },
  ]],

  [["rustpotentiaal", 5, "membraan", "Rustmembraanpotentiaal", "Membraanpotentiaal als gewogen gemiddelde", ["rustmembraanpotentiaal", "rustpotentiaal"], ["membraanpotentiaal"], BRON], [
    sprong([0.5, 0.5], [0.05, 0.1]), sprong([0.4, 0.7], [0.1, 0.1]),
    {
      modeId: "03", difficulty: 2, stem: "Bij een rustende cel is de geleidbaarheid voor kalium 9 keer zo groot als die voor natrium. Daarna sluiten er kaliumkanalen.",
      context: `Constant blijven: de concentraties en de geleidbaarheid voor natrium. ${RUST}`,
      steps: [
        voorspel("voorspelling", `Vergelijk de situatie na het sluiten met de rustende cel. ${MIN}`, [
          ["Membraanpotentiaal", "up", "Kalium weegt minder zwaar, dus de potentiaal schuift in de richting van ENa."],
          ["Evenwichtspotentiaal van natrium", "same", "De natriumconcentraties veranderden niet."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken de membraanpotentiaal van de rustende cel, vóór het sluiten.", rustpotentiaal([K(9), Na(1)]), "mV", 0, "Weeg −90 mV negen keer en +60 mV één keer, en deel door 10.", mv),
      ],
      explanation: "In rust overheerst kalium, dus de potentiaal ligt dicht bij EK. Minder kaliumgeleidbaarheid geeft depolarisatie.",
    },
  ]],

  [["drijvende-kracht", 5, "stroom", "Ionstroom", "Drijvende kracht op een ion", ["elektrochemische gradiënt", "omkeerpotentiaal"], ["membraanpotentiaal", "grafiek"], BRON], [
    stroom(-90, -60, "K", "Kalium", -140, 40), stroom(60, 20, "Na", "Natrium", -100, 100),
    {
      modeId: "03", difficulty: 3, stem: "De evenwichtspotentiaal van kalium is −90 mV. De membraanpotentiaal gaat van −70 naar −90 mV. De kaliumkanalen blijven open.",
      context: "Constant blijven: de kaliumconcentraties en de geleidbaarheid voor kalium. Drijvende kracht = membraanpotentiaal − evenwichtspotentiaal.",
      steps: [
        voorspel("voorspelling", "Vergelijk −90 mV met −70 mV.", [
          ["Netto-uitstroom van kalium", "down", "Bij −90 mV is de drijvende kracht nul en is er geen netto-uitstroom meer."],
          ["Evenwichtspotentiaal van kalium", "same", "De kaliumconcentraties bleven gelijk."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken de drijvende kracht bij de oude membraanpotentiaal van −70 mV.", -70 - -90, "mV", 0, "Reken −70 − (−90). Twee mintekens naast elkaar worden een plus.", mv),
      ],
      explanation: "Hoe verder de membraanpotentiaal van de evenwichtspotentiaal ligt, hoe groter de drijvende kracht. Op de evenwichtspotentiaal is de nettostroom nul, ook bij open kanalen.",
    },
  ]],
];
