import { aflezen, figuur, getal, keuze, tabel, voorspel, type DoelRij, type Opgave } from "./bouw";
import { celverloop, celvolume, reeks, snijpunt, teststof, verdeelWater, type CelBad, type Punt, type Water } from "./model";

/** Compartimenten (gebied 2) en Osmose (gebied 4). */

const BRON = ["openstax-ap2e", "eigen-berekening"];
const WATER = "Aannames: water passeert de celmembraan vrij, toegevoegd zout blijft buiten de cel, het evenwicht stelt zich direct in en er gaat in deze periode niets verloren via de nieren.";

const P: Water = { ecv: 14, icv: 28, osm: 290 };
const R: Water = { ecv: 12, icv: 24, osm: 290 };
const start = (w: Water, knop: string) => tabel("Uitgangswaarden", ["Grootheid", "Waarde", "Rol"], [
  ["Extracellulair volume (ECV)", `${w.ecv} L`, "uitkomst"], ["Intracellulair volume (ICV)", `${w.icv} L`, "uitkomst"],
  ["Osmolariteit", `${w.osm} mosmol/L`, "uitkomst"], ["Toevoeging of verlies", knop, "knop"],
]);
/** Volumeverandering tijdens een infuus van 60 minuten en het uur erna. */
const infuus = (liter: number, mosmol: number, eerst: "ecv" | "icv") => {
  const op = (t: number) => verdeelWater(P, (liter * Math.min(t, 60)) / 60, (mosmol * Math.min(t, 60)) / 60);
  return {
    op,
    figures: [figuur("volumes", "Verandering van de compartimenten", ["Tijd", "min", 0, 120, 20], ["Verandering", "L", -2, 2, 0.5], [
      { id: "nul", label: "Uitgangswaarde", points: [[0, 0], [120, 0]] as Punt[], dashed: true },
      ...(eerst === "ecv" ? (["ecv", "icv"] as const) : (["icv", "ecv"] as const)).map((id) => ({ id, label: id.toUpperCase(), points: reeks((t) => op(t)[id] - P[id], 0, 120), after: "voorspelling" }))])],
  };
};
const iso = infuus(1.5, 1.5 * 290, "ecv");
const kaal = infuus(1.5, 0, "icv");
const zout = infuus(0.5, 500, "icv");
const zoutDrempel = snijpunt((t) => P.icv - 0.5 - zout.op(t).icv, 0, 60);
const verlies = verdeelWater(R, -3, 0);
const puurZout = verdeelWater(R, 0, 300);

const plasma = (dosis: number, V: number, half: number, yMax: number) => {
  const c = (t: number) => teststof(dosis, V, Math.LN2 / half, t);
  return figuur("plasma", "Plasmaconcentratie van een teststof", ["Tijd na toediening", "h", 0, 24, 4], ["Concentratie", "mg/L", 0, yMax, yMax / 8], [
    { id: "terug", label: "Teruggerekend verloop", points: reeks(c, 0, 2, 20), dashed: true },
    { id: "gemeten", label: "Vanaf 2 uur, na menging", points: reeks(c, 2, 24) }]);
};

const zoutbad = (buiten: number): CelBad => ({ osmStart: 290, zout: buiten, ureum: 0, vast: 40, Lp: 0.02, Pu: 0 });
const ureumbad = (ureum: number, Pu: number): CelBad => ({ osmStart: 290, zout: 290, ureum, vast: 40, Lp: 0.05, Pu });
const VAST = "Constant blijven: het aantal vaste deeltjes in de cel en de samenstelling van het bad. In dit model is 40% van het beginvolume geen vrij water. Volume in % = 40 + 60 · (290 / osmolariteit van het bad). Ideale oplossing, gekozen snelheid.";

const tonisch = (buiten: number, yMin: number, yMax: number): Opgave => {
  const punten = celverloop(zoutbad(buiten), 60);
  const eind = celvolume(290, buiten, 40);
  const halfweg = punten.find(([, v]) => Math.abs(v - 100) >= Math.abs(eind - 100) / 2)![0];
  const op = eind > 100;
  return {
    modeId: "03", difficulty: 2, context: VAST,
    stem: `Een cel van 290 mosmol/L gaat op tijdstip 0 in een bad met alleen NaCl-oplossing van ${buiten} mosmol/L. NaCl telt hier als niet-doordringend.`,
    figures: [figuur("cel", "Celvolume na de overstap", ["Tijd", "s", 0, 60, 10], ["Celvolume", "% van de start", yMin, yMax, 10], [
      { id: "ref", label: "Beginvolume", points: [[0, 100], [60, 100]], dashed: true }, { id: "v", label: "Celvolume", points: punten, after: "voorspelling" }])],
    steps: [
      voorspel("voorspelling", "Vergelijk met de cel vlak vóór de overstap.", [
        ["Celvolume na 60 seconden", op ? "up" : "down", op ? "Het bad heeft een lagere concentratie niet-doordringende deeltjes, dus water gaat de cel in." : "Het bad heeft een hogere concentratie niet-doordringende deeltjes, dus water gaat de cel uit."],
        ["Osmolariteit in de cel na 60 seconden", op ? "down" : "up", "In het nieuwe evenwicht is de osmolariteit in de cel gelijk aan die van het bad."],
      ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
      aflezen("tijdstip", "Zet de aflezer op het tijdstip waarop de helft van de volumeverandering bereikt is.", "cel", halfweg, 2, "Bepaal eerst de eindwaarde rechts in de grafiek. Zoek dan het punt halverwege tussen 100% en die eindwaarde."),
      getal("uitkomst", "Bereken het celvolume in het nieuwe evenwicht met de gegeven formule.", eind, "%", 1, "Alleen de 60% vrij water verandert mee. De 40% vast deel tel je er daarna bij op."),
    ],
    explanation: "Water beweegt naar de kant met de hoogste concentratie niet-doordringende deeltjes, tot de osmolariteit aan beide kanten gelijk is. De hoeveelheid deeltjes in de cel en het bad waren constant.",
  };
};

const ureum = (c: number, Pu: number, tot: number, yMin: number): Opgave => {
  const punten = celverloop(ureumbad(c, Pu), tot);
  const dal = punten.reduce((a, p) => (p[1] < a[1] ? p : a));
  return {
    modeId: "03", difficulty: 3, context: `Constant blijven: het zout in het bad (290 mosmol/L), het ureum in het bad (${c} mmol/L) en het aantal vaste deeltjes in de cel. Water passeert snel, ureum langzaam. Gekozen snelheden, ideale oplossing.`,
    stem: `Een cel ligt in een isotone zoutoplossing van 290 mosmol/L. Op tijdstip 0 komt er ${c} mmol/L ureum bij in het bad.`,
    figures: [figuur("cel", "Celvolume na toevoegen van ureum", ["Tijd", "s", 0, tot, tot / 6], ["Celvolume", "% van de start", yMin, 200 - yMin, 10], [
      { id: "ref", label: "Beginvolume", points: [[0, 100], [tot, 100]], dashed: true }, { id: "v", label: "Celvolume", points: punten, after: "voorspelling" }])],
    steps: [
      voorspel("voorspelling", "Vergelijk met het volume bij de start. Rond in gedachten af op hele procenten.", [
        ["Celvolume na 10 seconden", "down", "Ureum zit eerst vooral buiten de cel en trekt daar water aan."],
        [`Celvolume na ${tot / 60} minuten`, "same", "Ureum is dan aan beide kanten even geconcentreerd en trekt netto geen water meer aan."],
      ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
      aflezen("tijdstip", "Zet de aflezer op het tijdstip waarop het celvolume het kleinst is.", "cel", dal[0], 4, "Zoek het laagste punt van de curve."),
      keuze("conclusie", "Welke eigenschap van ureum verklaart het tweede deel van de curve?", "Het dringt de cel langzaam binnen", [
        ["Het valt in water in twee deeltjes uiteen", "Ureum valt niet uiteen. Dat zou bovendien geen herstel verklaren."],
        ["Het verlaagt de osmolariteit van het bad", "Het bad kreeg er deeltjes bij, dus de osmolariteit steeg."],
        ["Het maakt de membraan ondoorlaatbaar voor water", "Dan zou het celvolume niet meer kunnen veranderen."],
      ]),
    ],
    explanation: "Een doordringende stof geeft alleen tijdelijk waterverplaatsing. Het uiteindelijke celvolume hangt af van de niet-doordringende deeltjes, en die bleven constant.",
  };
};

export const water: [DoelRij, Opgave[]][] = [
  [["isotoon", 2, "waterverdeling", "Waterverdeling", "Isotone volumeverandering", ["isotoon infuus", "isotoon verlies"], ["water", "compartimenten"], BRON], [
    {
      modeId: "03", difficulty: 2, table: start(P, "1,5 L van een zoutoplossing van 290 mosmol/L, in 60 minuten"), context: `Constant blijven: het zout in de cellen en de infuussnelheid. ${WATER}`,
      stem: "Iemand krijgt in een uur 1,5 liter isotone zoutoplossing via een infuus.", figures: iso.figures,
      steps: [
        voorspel("voorspelling", "Vergelijk de toestand na het infuus met de uitgangswaarden.", [
          ["Extracellulair volume", "up", "Zout en water komen in het ECV en het zout blijft daar."],
          ["Intracellulair volume", "same", "Er ontstaat geen osmotisch verschil, dus er gaat netto geen water door de celmembraan."],
          ["Osmolariteit", "same", "De oplossing heeft dezelfde osmolariteit als het lichaamsvocht."],
        ], "Je voorspelling staat vast. De doorgerekende volumes zijn nu zichtbaar."),
        aflezen("tijdstip", "Zet de aflezer op het tijdstip waarop het ECV met 1,0 L is veranderd.", "volumes", 40, 3, "Zoek 1,0 L op de verticale as en ga horizontaal naar de ECV-lijn."),
        getal("uitkomst", "Hoe groot is het ECV na het infuus?", iso.op(60).ecv, "L", 1, "Tel het hele infuus bij het ECV op. Er gaat niets naar de cellen.", { altUnits: [{ unit: "mL", factor: 0.001 }] }),
      ],
      explanation: "Isotoon vocht verandert de osmolariteit niet en geeft dus geen waterverplaatsing tussen ECV en ICV. Het hele volume blijft extracellulair.",
    },
    {
      modeId: "03", difficulty: 2, table: start(R, "verlies van 2 L vocht van 290 mosmol/L uit het ECV"), context: `Constant blijft: het zout in de cellen. ${WATER}`,
      stem: "Iemand verliest door diarree 2 liter isotoon vocht en heeft nog niets gedronken.",
      steps: [
        voorspel("voorspelling", "Vergelijk met de uitgangswaarden.", [
          ["Extracellulair volume", "down", "Het verloren vocht komt uit het ECV."],
          ["Intracellulair volume", "same", "De osmolariteit verandert niet, dus de cellen verliezen netto geen water."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Hoeveel procent van het ECV is verloren gegaan?", (2 / 12) * 100, "%", 0, "Deel het verlies door het ECV van 12 L, niet door het totale lichaamswater van 36 L."),
      ],
      explanation: "Isotoon verlies komt volledig voor rekening van het ECV. Daardoor daalt juist het circulerende volume, ook al is 2 liter maar een klein deel van het totale lichaamswater.",
    },
  ]],

  [["water-zonder-zout", 2, "waterverdeling", "Waterverdeling", "Winst of verlies van water zonder zout", ["vrij water", "zuiver water"], ["water", "compartimenten"], BRON], [
    {
      modeId: "03", difficulty: 2, table: start(P, "1,5 L water zonder zout, opgenomen in 60 minuten"), context: `Constant blijft: de hoeveelheid zout in elk compartiment. ${WATER}`,
      stem: "Iemand drinkt 1,5 liter water. Het wordt in een uur gelijkmatig uit de darm opgenomen.", figures: kaal.figures,
      steps: [
        voorspel("voorspelling", "Vergelijk de toestand na opname met de uitgangswaarden.", [
          ["Extracellulair volume", "up", "Een deel van het water blijft in het ECV."],
          ["Intracellulair volume", "up", "Water verdunt eerst het ECV en gaat daarna deels de cellen in."],
          ["Osmolariteit", "down", "Dezelfde hoeveelheid deeltjes zit nu in meer water."],
        ], "Je voorspelling staat vast. De doorgerekende volumes zijn nu zichtbaar."),
        aflezen("tijdstip", "Zet de aflezer op het tijdstip waarop het ICV met 0,5 L is veranderd.", "volumes", 30, 3, "Zoek 0,5 L op de verticale as en ga horizontaal naar de ICV-lijn."),
        getal("uitkomst", "Hoeveel liter van het opgenomen water zit uiteindelijk in de cellen?", kaal.op(60).icv - P.icv, "L", 1, "Water verdeelt zich in verhouding tot de compartimenten: 28 van de 42 L is intracellulair.", { altUnits: [{ unit: "mL", factor: 0.001 }] }),
      ],
      explanation: "Water zonder zout verdeelt zich over alle compartimenten in verhouding tot hun volume. Twee derde komt dus in de cellen. De hoeveelheid zout was constant.",
    },
    {
      modeId: "03", difficulty: 3, table: start(R, "verlies van 3 L water zonder zout"), context: `Constant blijft: de hoeveelheid zout in elk compartiment. ${WATER}`,
      stem: "Iemand kan een tijd niet drinken en verliest 3 liter water zonder zout.",
      steps: [
        voorspel("voorspelling", "Vergelijk met de uitgangswaarden.", [
          ["Extracellulair volume", "down", "Het ECV draagt een derde van het verlies."],
          ["Intracellulair volume", "down", "De osmolariteit van het ECV stijgt en trekt water uit de cellen."],
          ["Osmolariteit", "up", "Dezelfde hoeveelheid deeltjes zit in minder water."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken de nieuwe osmolariteit.", verlies.osm, "mosmol/L", 0, "De totale hoeveelheid is 36 L · 290 mosmol/L. Deel die door het volume dat overblijft: 33 L."),
      ],
      explanation: "Bij verlies van water zonder zout stijgt de osmolariteit en krimpen beide compartimenten. De hoeveelheid opgeloste deeltjes bleef constant.",
    },
  ]],

  [["zoutbelasting", 2, "waterverdeling", "Waterverdeling", "Hypertone belasting van het ECV", ["hypertoon infuus", "zoutbelasting"], ["water", "compartimenten"], BRON], [
    {
      modeId: "03", difficulty: 3, table: start(P, "0,5 L van een zoutoplossing van 1000 mosmol/L, in 60 minuten"), context: `Constant blijft: de hoeveelheid zout in de cellen. Fictief rekenscenario. ${WATER}`,
      stem: "In een rekenscenario komt er in een uur 0,5 liter sterk geconcentreerde zoutoplossing in het ECV.", figures: zout.figures,
      steps: [
        voorspel("voorspelling", "Vergelijk de toestand na 60 minuten met de uitgangswaarden.", [
          ["Extracellulair volume", "up", "Het ECV krijgt het infuus en daarbovenop water uit de cellen."],
          ["Intracellulair volume", "down", "Het extra zout buiten de cel trekt water uit de cel."],
          ["Osmolariteit", "up", "Er komen verhoudingsgewijs meer deeltjes dan water bij."],
        ], "Je voorspelling staat vast. De doorgerekende volumes zijn nu zichtbaar."),
        aflezen("tijdstip", "Zet de aflezer op het tijdstip waarop het ICV met 0,5 L is veranderd.", "volumes", zoutDrempel, 3, "Zoek een verandering van 0,5 L en ga horizontaal naar de ICV-lijn."),
        keuze("conclusie", "Waarom verandert het ECV met meer dan de 0,5 L van het infuus?", "Er gaat ook water vanuit de cellen naar het ECV", [
          ["De nieren houden extra water vast", "De nieren doen in dit scenario niet mee."],
          ["Zout neemt in water zelf veel ruimte in", "Dat effect is verwaarloosbaar en zit niet in het model."],
          ["Er gaat zout uit de cellen naar het ECV", "De hoeveelheid zout in de cellen was constant. Alleen water verplaatste zich."],
        ]),
      ],
      explanation: "Zout dat buiten de cel blijft, verhoogt de osmolariteit van het ECV. Water volgt vanuit de cellen tot de osmolariteit weer overal gelijk is.",
    },
    {
      modeId: "03", difficulty: 3, table: start(R, "300 mosmol zout, zonder water"), context: `Constant blijven: het totale lichaamswater (36 L) en het zout in de cellen. ${WATER}`,
      stem: "Iemand krijgt 300 mosmol zout binnen zonder water. Al het zout komt in het ECV.",
      steps: [
        voorspel("voorspelling", "Vergelijk met de uitgangswaarden.", [
          ["Extracellulair volume", "up", "Het zout trekt water uit de cellen naar het ECV."],
          ["Intracellulair volume", "down", "Water gaat naar de kant met de meeste niet-doordringende deeltjes."],
          ["Totaal lichaamswater", "same", "Er kwam geen water bij en er ging niets verloren."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken de nieuwe osmolariteit.", puurZout.osm, "mosmol/L", 0, "Verdeel de extra 300 mosmol over het totale lichaamswater van 36 L, want water passeert de celmembraan."),
      ],
      explanation: "Het zout blijft in het ECV, maar de osmolariteit stijgt in beide compartimenten doordat water zich verplaatst. Het totale lichaamswater was constant.",
    },
  ]],

  [["verdelingsvolume", 2, "meting", "Volumes meten", "Verdelingsvolume uit een teststof", ["Vd", "distributievolume", "indicatorverdunning"], ["compartimenten", "grafiek"], ["boron", "eigen-berekening"]], [
    ...([[600, 40, 6, 16, "het totale lichaamswater", "een stof die vrij door celmembranen gaat"], [420, 14, 8, 32, "het extracellulaire volume", "een stof die niet in cellen komt"]] as const).map(([dosis, V, half, yMax, ruimte, stof]): Opgave => ({
      modeId: "06", difficulty: 3, stem: `Iemand krijgt in één keer ${dosis} mg van ${stof}. Vanaf 2 uur na toediening is de stof goed gemengd en daalt de concentratie alleen door uitscheiding.`,
      context: `Constant blijven: het verdelingsvolume en de uitscheidingssnelheid. Model: C = C0 · e^(−k·t), met C0 = dosis / volume. Fictieve teststof met een halveringstijd van ${half} uur.`,
      figures: [plasma(dosis, V, half, yMax)],
      steps: [
        aflezen("tijdstip", "Zet de aflezer op het tijdstip waarvan je de concentratie nodig hebt om het volume te berekenen.", "plasma", 0, 0.5, "Je hebt de concentratie nodig alsof de hele dosis direct gemengd was en er nog niets was uitgescheiden."),
        getal("uitkomst", "Bereken het verdelingsvolume met de concentratie op dat tijdstip.", V, "L", 0, "Deel de dosis door de teruggerekende beginconcentratie. Bij een latere concentratie is er al stof uitgescheiden.", { tolerance: V * 0.05, altUnits: [{ unit: "mL", factor: 0.001 }], rounding: "Rond af op een hele liter. Een afleesfout tot 5% telt nog goed." }),
        keuze("conclusie", "Welke ruimte heb je hiermee geschat?", ruimte[0].toUpperCase() + ruimte.slice(1), [
          ["Alleen het plasmavolume", "Het plasmavolume is ongeveer 3 L. Daarvoor heb je een stof nodig die in de bloedbaan blijft."],
          V === 14 ? ["Het totale lichaamswater", "Dan zou de stof ook in de cellen moeten komen."] : ["Het extracellulaire volume", "De stof gaat ook de cellen in, dus het volume is groter dan het ECV."],
          ["Alleen het intracellulaire volume", "De stof is in het plasma gemeten en zit dus ook buiten de cellen."],
        ]),
      ],
      explanation: "Verdelingsvolume is dosis gedeeld door de teruggerekende beginconcentratie. Welke ruimte je meet, hangt af van de membranen die de stof kan passeren.",
    })),
    {
      modeId: "03", difficulty: 2, stem: "Je dient van twee teststoffen elk 200 mg toe. Stof A blijft buiten de cellen. Stof B verdeelt zich ook over de cellen.",
      context: "Constant blijven: de dosis en het lichaamswater. Er is nog niets uitgescheiden en beide stoffen zijn volledig gemengd. Volume = dosis / concentratie.",
      steps: [
        voorspel("voorspelling", "Vergelijk stof B met stof A.", [
          ["Beginconcentratie in het plasma", "down", "Dezelfde hoeveelheid verdeelt zich over een grotere ruimte."],
          ["Verdelingsvolume", "up", "Stof B bereikt ook het intracellulaire water."],
        ], "Je voorspelling staat vast. De beginconcentratie van stof B is 5 mg/L."),
        getal("uitkomst", "Bereken het verdelingsvolume van stof B bij een beginconcentratie van 5 mg/L.", 200 / 5, "L", 0, "Deel de dosis in mg door de concentratie in mg per liter.", { altUnits: [{ unit: "mL", factor: 0.001 }] }),
      ],
      explanation: "Een lage beginconcentratie bij dezelfde dosis wijst op een groot verdelingsvolume.",
    },
  ]],

  [["osmolariteit", 4, "deeltjes", "Deeltjes tellen", "Osmolariteit van een oplossing", ["osmolariteit", "osmotische concentratie"], ["osmose", "rekenen"], BRON], [
    {
      modeId: "03", difficulty: 1, stem: "Een bak bevat 100 mmol/L glucose. Je vervangt de glucose door 100 mmol/L NaCl.",
      context: "Constant blijven: het volume en de concentratie in mmol/L. Reken met volledige splitsing van NaCl in Na⁺ en Cl⁻.",
      steps: [
        voorspel("voorspelling", "Vergelijk de NaCl-oplossing met de glucose-oplossing.", [
          ["Osmolariteit", "up", "NaCl splitst in twee deeltjes, glucose blijft één deeltje."],
          ["Aantal mmol opgeloste stof per liter", "same", "Beide oplossingen bevatten 100 mmol per liter."],
        ], "Je voorspelling staat vast. Reken nu een gemengde oplossing door."),
        getal("uitkomst", "Bereken de osmolariteit van een oplossing met 140 mmol/L NaCl en 10 mmol/L glucose.", 2 * 140 + 10, "mosmol/L", 0, "Tel elk deeltje: NaCl telt twee keer, glucose één keer."),
      ],
      explanation: "Osmolariteit telt deeltjes, geen moleculen. NaCl telt bij volledige splitsing dubbel en glucose enkel.",
    },
    {
      modeId: "03", difficulty: 2, stem: "Een bak bevat 150 mmol/L NaCl. Je vervangt die door 100 mmol/L CaCl₂.",
      context: "Constant blijft: het volume. Reken met volledige splitsing: NaCl in twee en CaCl₂ in drie deeltjes.",
      steps: [
        voorspel("voorspelling", "Vergelijk de CaCl₂-oplossing met de NaCl-oplossing.", [
          ["Osmolariteit", "same", "150 · 2 en 100 · 3 geven hetzelfde aantal deeltjes per liter."],
          ["Aantal mmol opgeloste stof per liter", "down", "Het gaat van 150 naar 100 mmol per liter."],
        ], "Je voorspelling staat vast. Reken nu een gemengde oplossing door."),
        getal("uitkomst", "Bereken de osmolariteit van een oplossing met 120 mmol/L NaCl, 5 mmol/L CaCl₂ en 20 mmol/L ureum.", 2 * 120 + 3 * 5 + 20, "mosmol/L", 0, "Ureum splitst niet en telt één keer. CaCl₂ telt drie keer."),
      ],
      explanation: "Vermenigvuldig elke concentratie met het aantal deeltjes per molecuul en tel alles op.",
    },
    {
      modeId: "06", difficulty: 2, stem: "De grafiek toont de osmolariteit van drie oplossingen: glucose, NaCl en CaCl₂. De lijnen hebben een neutrale letter.",
      context: "Constant blijft: volledige splitsing van de zouten bij elke concentratie. Dat is een vereenvoudiging.",
      figures: [figuur("lijnen", "Osmolariteit en concentratie", ["Concentratie", "mmol/L", 0, 200, 25], ["Osmolariteit", "mosmol/L", 0, 600, 100],
        ([["a", 2], ["b", 3], ["c", 1]] as const).map(([id, n]) => ({ id, label: `Oplossing ${id.toUpperCase()}`, points: reeks((c) => n * c, 0, 200, 20) })))],
      steps: [
        aflezen("punt", "Zet de aflezer op de concentratie waarbij oplossing A een osmolariteit van 300 mosmol/L heeft.", "lijnen", 150, 5, "Zoek 300 mosmol/L op de verticale as en ga horizontaal naar lijn A."),
        keuze("conclusie", "Welke stof hoort bij oplossing B?", "CaCl₂", [["NaCl", "NaCl geeft twee deeltjes: 100 mmol/L hoort dan bij 200 mosmol/L."], ["Glucose", "Glucose splitst niet: 100 mmol/L hoort dan bij 100 mosmol/L."]]),
      ],
      explanation: "De helling van de lijn is het aantal deeltjes per opgelost molecuul: 1 voor glucose, 2 voor NaCl en 3 voor CaCl₂.",
    },
  ]],

  [["celvolume", 4, "tonus", "Tonus en celvolume", "Celvolume in een zoutoplossing", ["tonus", "tonicity", "zwellen en krimpen"], ["osmose", "cel"], BRON], [
    tonisch(200, 60, 140), tonisch(400, 60, 140),
    {
      modeId: "03", difficulty: 2, stem: "Een cel van 290 mosmol/L gaat naar een oplossing van 580 mosmol/L met alleen niet-doordringende deeltjes.", context: VAST,
      steps: [
        voorspel("voorspelling", "Vergelijk het nieuwe evenwicht met de start.", [
          ["Celvolume", "down", "Er gaat water uit de cel naar de geconcentreerdere oplossing."],
          ["Aantal vaste deeltjes in de cel", "same", "Alleen water passeert de membraan in dit model."],
        ], "Je voorspelling staat vast."),
        getal("uitkomst", "Bereken het nieuwe celvolume als percentage van het beginvolume.", celvolume(290, 580, 40), "%", 0, "Alleen de 60% vrij water halveert. Het vaste deel van 40% blijft."),
      ],
      explanation: "Bij een twee keer zo hoge osmolariteit halveert het vrije water: 60% wordt 30%. Met het vaste deel van 40% komt het volume op 70%.",
    },
  ]],

  [["doordringend", 4, "tonus", "Tonus en celvolume", "Effect van een doordringende stof", ["effectieve osmolariteit", "ureum en tonus"], ["osmose", "cel"], BRON], [
    ureum(100, 2, 240, 70), ureum(200, 3, 240, 70),
    {
      modeId: "03", difficulty: 3, stem: "Een rode bloedcel van 290 mosmol/L gaat naar een oplossing met alleen 290 mmol/L ureum. Er zit geen zout in de oplossing.",
      context: "Constant blijven: de samenstelling van de oplossing en het aantal vaste deeltjes in de cel. Ureum passeert de membraan van de rode bloedcel. Bekijk de eerste minuten.",
      steps: [
        voorspel("voorspelling", "Vergelijk met het moment vlak na het onderdompelen.", [
          ["Hoeveelheid ureum in de cel", "up", "Ureum diffundeert van buiten naar binnen."],
          ["Celvolume", "up", "Met het ureum gaat ook water de cel in. Buiten zijn er geen deeltjes die het water tegenhouden."],
        ], "Je voorspelling staat vast."),
        keuze("conclusie", "Hoe noem je deze oplossing ten opzichte van de cel?", "Iso-osmotisch en hypotoon", [
          ["Iso-osmotisch en isotoon", "De osmolariteit is gelijk, maar het celvolume verandert. Dan is de oplossing niet isotoon."],
          ["Hyperosmotisch en hypotoon", "De osmolariteit is aan beide kanten 290 mosmol/L."],
          ["Hypo-osmotisch en hypertoon", "De osmolariteit is gelijk en de cel krimpt niet."],
        ]),
      ],
      explanation: "Osmolariteit telt alle deeltjes. Tonus kijkt alleen naar deeltjes die niet door de membraan gaan. Ureum telt daarom niet mee voor de tonus.",
    },
  ]],
];
