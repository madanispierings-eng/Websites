import { aflezen, figuur, getal, keuze, nl, tabel, voorspel, type DoelRij, type Opgave } from "./bouw";
import { blijvendeAfwijking, halveringstijd, reeks, regelkring, toppen, vertraagd, zelfversterking, type Regelkring } from "./model";

/** Homeostase (gebied 1) en Terugkoppeling (gebied 6). */

const BRON = ["openstax-ap2e", "eigen-berekening"];
const GELDIG = "Model: dT/dt = −k · (T − ingestelde waarde) + verstoring. Het geldt alleen voor kleine afwijkingen, tot ongeveer 1,5 °C. De getallen zijn gekozen om mee te oefenen, het zijn geen metingen.";
const temp = (id: string, title: string, series: Parameters<typeof figuur>[4], tot = 180) =>
  figuur(id, title, ["Tijd", "min", 0, tot, tot / 6], ["Temperatuur", "°C", 35.5, 38.5, 0.5], series);
const setpoint = (T0: number, tot = 180) => ({ id: "ref", label: "Ingestelde waarde", points: [[0, T0], [tot, T0]] as [number, number][], dashed: true });

const warm: Regelkring = { T0: 37, k: 0.05, q: 0.04, aan: 10, uit: 70 };
const koud: Regelkring = { T0: 37, k: 0.04, q: -0.03, aan: 20, uit: 80 };
const kring = (r: Regelkring) => tabel("Uitgangswaarden", ["Grootheid", "Waarde", "Rol"], [
  ["Temperatuur bij de start", `${nl(r.T0, 1)} °C`, "start"],
  ["Ingestelde waarde", `${nl(r.T0, 1)} °C`, "constant"],
  ["Sterkte van de terugkoppeling (k)", `${nl(r.k, 2)} per minuut`, "constant"],
  ["Verstoring", `${nl(r.q, 2)} °C per minuut, van minuut ${r.aan} tot ${r.uit}`, "knop"],
  ["Verloop van de temperatuur", "afgedekt", "uitkomst"],
]);

const herstel = (T0: number, a: number, half: number, uit: number) => {
  const k = Math.LN2 / half;
  // Lang genoeg op de afwijking gehouden; vanaf `uit` alleen nog herstel.
  return { k, points: [[0, T0 + a], ...reeks((t) => T0 + a * Math.exp(-k * (t - uit)), uit, 90)] as [number, number][] };
};

const koorts: Regelkring = { T0: 37, k: 0.04, q: 0.04 * 1.2, aan: 10, uit: 1e9 };
const zakt: Regelkring = { T0: 38.2, k: 0.05, q: -0.05 * 1.2, aan: 20, uit: 1e9 };

const zwak: Regelkring = { T0: 37, k: 0.03, q: 0.03, aan: 0, uit: 120 };
const sterk: Regelkring = { ...zwak, k: 0.06 };

const S1 = { x0: 2, a: 0.5, max: 100 };
const piekTijd = Math.log(S1.max / S1.x0 - 1) / S1.a;
const S2 = { x0: 1, a: 0.4, max: 100 };
const halfA = Math.log(S2.max / S2.x0 - 1) / S2.a;

const badGrafiek = (k: number, tau: number, tot: number, after?: string) =>
  figuur("bad", "Waterbad met thermostaat", ["Tijd", "min", 0, tot, tot / 6], ["Afwijking", "°C", -1, 1, 0.5], [
    { id: "nul", label: "Ingestelde temperatuur", points: [[0, 0], [tot, 0]], dashed: true },
    { id: "bad", label: "Watertemperatuur", points: reeks((t) => vertraagd(k, tau, 1, t), 0, tot, 240), after },
  ]);
const [a1, a2] = toppen(0.65, 2, 24);
const [b1, b2] = toppen(0.45, 3, 36);

export const regeling: [DoelRij, Opgave[]][] = [
  [["verstoring", 1, "regelkring", "Regelkring", "Reactie van een regelkring op een verstoring", ["homeostase", "negatieve terugkoppeling"], ["homeostase", "temperatuur"], BRON], [
    {
      modeId: "03", difficulty: 2, table: kring(warm), context: `Constant blijven: de ingestelde waarde, k en de extra warmte per minuut zolang die aanstaat. ${GELDIG}`,
      stem: "Een lichaam krijgt een uur lang extra warmte. De regelkring verhoogt de warmteafgifte in verhouding tot de afwijking.",
      figures: [temp("verloop", "Temperatuur bij een tijdelijke warmtebron", [setpoint(37), { id: "t", label: "Lichaamstemperatuur", points: reeks((t) => regelkring(warm, t), 0, 180, 180), after: "voorspelling" }])],
      steps: [
        voorspel("voorspelling", "Vergelijk met de uitgangswaarde van 37,0 °C. Rond in gedachten af op 0,1 °C.", [
          ["Temperatuur op minuut 70", "up", "Tot minuut 70 komt er warmte bij. De terugkoppeling remt de stijging, maar heft haar niet helemaal op."],
          ["Temperatuur op minuut 180", "same", "De verstoring is dan 110 minuten weg. De afwijking is tot minder dan 0,01 °C uitgedoofd."],
        ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
        aflezen("tijdstip", "Zet de aflezer op het moment waarop de temperatuur het verst van de ingestelde waarde ligt.", "verloop", 70, 3, "Zoek het punt met de grootste afstand tot de stippellijn. Dat ligt waar de extra warmte stopt."),
        keuze("conclusie", "Waarom loopt de curve tijdens de opwarming steeds vlakker?", "Een grotere afwijking roept een sterkere tegenreactie op", [
          ["De extra warmte per minuut neemt geleidelijk af", "De extra warmte is in dit scenario constant. De tegenreactie verandert."],
          ["De ingestelde waarde schuift langzaam omhoog", "De ingestelde waarde bleef 37,0 °C, zoals de stippellijn laat zien."],
          ["De regelkring schakelt pas bij de top in", "De tegenreactie werkt vanaf de eerste afwijking en groeit daarmee mee."],
        ]),
      ],
      explanation: "Bij negatieve terugkoppeling groeit de tegenreactie met de afwijking. Daardoor vlakt de stijging af en verdwijnt de afwijking als de verstoring stopt. Ingestelde waarde, k en verstoring waren constant.",
    },
    {
      modeId: "03", difficulty: 2, table: kring(koud), context: `Constant blijven: de ingestelde waarde, k en het extra warmteverlies per minuut zolang dat aanstaat. ${GELDIG}`,
      stem: "Een lichaam verliest een uur lang extra warmte. De regelkring reageert in verhouding tot de afwijking.",
      figures: [temp("verloop", "Temperatuur bij een tijdelijk warmteverlies", [setpoint(37, 240), { id: "t", label: "Lichaamstemperatuur", points: reeks((t) => regelkring(koud, t), 0, 240, 240), after: "voorspelling" }], 240)],
      steps: [
        voorspel("voorspelling", "Vergelijk met de uitgangswaarde van 37,0 °C. Rond in gedachten af op 0,1 °C.", [
          ["Temperatuur op minuut 80", "down", "Er gaat tot minuut 80 extra warmte verloren. De regelkring beperkt de daling, maar voorkomt haar niet."],
          ["Temperatuur op minuut 240", "same", "Het extra verlies is dan 160 minuten voorbij en de afwijking is uitgedoofd."],
        ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
        aflezen("tijdstip", "Zet de aflezer op het moment waarop het herstel begint.", "verloop", 80, 4, "Het herstel begint zodra het extra warmteverlies stopt, op het verste punt van de stippellijn."),
        keuze("conclusie", "Waarom gaat het herstel eerst snel en daarna steeds langzamer?", "De drijvende afwijking wordt tijdens het herstel kleiner", [
          ["De regelkring raakt door zijn warmtevoorraad heen", "In dit model is er geen voorraad die opraakt. De reactie volgt de afwijking."],
          ["Het extra warmteverlies keert geleidelijk terug", "Na minuut 80 is er geen extra verlies meer."],
          ["De ingestelde waarde daalt tijdens het herstel", "De ingestelde waarde bleef 37,0 °C."],
        ]),
      ],
      explanation: "De herstelsnelheid is evenredig met de afwijking die nog over is. Bij een kleine afwijking is de correctie dus klein. Ingestelde waarde en k waren constant.",
    },
    {
      modeId: "03", difficulty: 1, stem: "Iemand stapt van een warme kamer in de koude buitenlucht. De ingestelde lichaamstemperatuur verandert niet.",
      context: "Constant blijven: de ingestelde waarde en de kleding. Bekijk de reactie van het lichaam in de eerste minuten.",
      steps: [
        voorspel("voorspelling", "Voorspel de reactie ten opzichte van de situatie binnen.", [
          ["Doorbloeding van de huid", "down", "Vaatvernauwing in de huid beperkt het warmteverlies."],
          ["Warmteproductie door de spieren", "up", "Een hogere spierspanning en rillen leveren extra warmte."],
        ], "Je voorspelling staat vast. Beide reacties beperken de daling van de kerntemperatuur."),
        keuze("conclusie", "Waaraan herken je hier negatieve terugkoppeling?", "De reactie werkt de afwijking tegen", [
          ["De reactie versterkt de afwijking", "Dat past bij positieve terugkoppeling."],
          ["Een van de grootheden daalt", "Negatief gaat over het tegenwerken van de afwijking, niet over een daling van een grootheid."],
          ["De reactie is voor de persoon onprettig", "Of iets onprettig voelt, zegt niets over het type terugkoppeling."],
        ]),
      ],
      explanation: "Beide reacties verminderen de afkoeling. Het woord negatief betekent dat de reactie tegengesteld is aan de afwijking.",
    },
  ]],

  [["hersteltijd", 1, "tijdverloop", "Verloop in de tijd", "Halveringstijd van een afwijking", ["halfwaardetijd", "hersteltijd"], ["homeostase", "grafiek"], BRON], [
    ...([[1, 15, 10, "extra warmte"], [-0.8, 20, 15, "extra afkoeling"]] as const).map(([a, half, uit, bron]): Opgave => {
      const { points } = herstel(37, a, half, uit);
      return {
        modeId: "06", difficulty: 2, context: `Constant blijven: de ingestelde waarde en de sterkte van de terugkoppeling. ${GELDIG}`,
        stem: `De temperatuur werd op ${nl(37 + a, 1)} °C gehouden. Op minuut ${uit} stopt de ${bron} en begint het herstel naar 37,0 °C.`,
        figures: [figuur("herstel", "Herstel na het stoppen van een verstoring", ["Tijd", "min", 0, 90, 10], ["Temperatuur", "°C", 35.5, 38.5, 0.5], [
          { id: "ref", label: "Ingestelde waarde", points: [[0, 37], [90, 37]], dashed: true }, { id: "t", label: "Lichaamstemperatuur", points }])],
        steps: [
          aflezen("punt", "Zet de aflezer op het tijdstip waarop de helft van de afwijking is verdwenen.", "herstel", uit + half, 2, `De beginafwijking is ${nl(Math.abs(a), 1)} °C. Zoek waar nog ${nl(Math.abs(a) / 2, 1)} °C afwijking over is.`),
          getal("duur", "Hoeveel minuten duurde dat vanaf het begin van het herstel?", half, "min", 0, `Trek minuut ${uit}, het begin van het herstel, af van het afgelezen tijdstip.`, { tolerance: 2, altUnits: [{ unit: "s", factor: 1 / 60 }], rounding: "Rond af op een hele minuut. Een afleesfout van 2 minuten telt nog goed." }),
          keuze("conclusie", "Hoeveel van de beginafwijking is er na twee van die perioden nog over?", "Een kwart", [
            ["Niets", "Elke periode halveert wat er nog over is, dus na twee perioden is er nog een rest."],
            ["De helft", "Dat geldt na één periode."],
            ["Drie kwart", "Dat deel is na twee perioden juist verdwenen."],
          ]),
        ],
        explanation: "Bij een correctie die evenredig is met de afwijking halveert de afwijking telkens in dezelfde tijd. Na twee halveringstijden is een kwart over.",
      };
    }),
    {
      modeId: "03", difficulty: 3, stem: "Een regelkring herstelt een afwijking met een snelheid die evenredig is met de afwijking. Je draait de sterkte k op van 0,05 naar 0,10 per minuut.",
      context: `Constant blijven: de ingestelde waarde en de beginafwijking. De halveringstijd is 0,693 / k. ${GELDIG}`,
      steps: [
        voorspel("voorspelling", "Vergelijk met de oude instelling.", [
          ["Halveringstijd van de afwijking", "down", "Een grotere k geeft bij dezelfde afwijking een snellere correctie."],
          ["Waarde waarnaar de kring terugkeert", "same", "De ingestelde waarde verandert niet door een sterkere terugkoppeling."],
        ], "Je voorspelling staat vast. Reken de nieuwe halveringstijd uit."),
        getal("uitkomst", "Bereken de halveringstijd bij k = 0,10 per minuut.", halveringstijd(0.1), "min", 1, "Deel 0,693 door de nieuwe waarde van k, niet door de oude.", { altUnits: [{ unit: "s", factor: 1 / 60 }] }),
      ],
      explanation: "De halveringstijd is ln 2 gedeeld door k. Een twee keer zo sterke terugkoppeling halveert de tijd, terwijl de ingestelde waarde gelijk blijft.",
    },
  ]],

  [["instelpunt", 1, "instelwaarde", "Ingestelde waarde", "Verschuiving van de ingestelde waarde", ["setpoint", "verschuiving van het setpoint", "koorts"], ["homeostase", "koorts"], BRON], [
    ...([[koorts, 38.2, "up"], [zakt, 37, "down"]] as const).map(([r, nieuw, t]): Opgave => {
      const half = r.aan + halveringstijd(r.k);
      const midden = (r.T0 + nieuw) / 2;
      const op = t === "up";
      return {
        modeId: "03", difficulty: 2,
        stem: `De ingestelde waarde van de temperatuurregeling gaat op minuut ${r.aan} van ${nl(r.T0, 1)} naar ${nl(nieuw, 1)} °C, ${op ? "zoals aan het begin van koorts" : "zoals wanneer koorts verdwijnt"}.`,
        context: `Constant blijven: de sterkte k (${nl(r.k, 2)} per minuut) en de omgeving. ${GELDIG}`,
        figures: [temp("verloop", "Temperatuur na een nieuwe ingestelde waarde", [
          { id: "ref", label: "Ingestelde waarde", points: [[0, r.T0], [r.aan, r.T0], [r.aan, nieuw], [180, nieuw]], dashed: true },
          { id: "t", label: "Lichaamstemperatuur", points: reeks((x) => regelkring(r, x), 0, 180, 180), after: "voorspelling" }])],
        steps: [
          voorspel("voorspelling", `Vergelijk met de situatie vlak vóór minuut ${r.aan}.`, [
            ["Warmteproductie direct na de verschuiving", t, op ? "De temperatuur ligt nu onder de nieuwe ingestelde waarde. Het lichaam reageert alsof het te koud is." : "De temperatuur ligt nu boven de nieuwe ingestelde waarde. Het lichaam maakt minder warmte en geeft meer af."],
            ["Lichaamstemperatuur op minuut 180", t, `De regelkring stuurt naar ${nl(nieuw, 1)} °C en is daar op minuut 180 vrijwel aangekomen.`],
          ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
          aflezen("tijdstip", `Zet de aflezer op het tijdstip waarop de temperatuur ${nl(midden, 1)} °C is.`, "verloop", half, 4, "Zoek de gevraagde waarde op de verticale as en ga horizontaal naar de curve."),
          keuze("conclusie", "Waarin verschilt dit van een verstoring door een warme of koude omgeving?", "De regelkring stuurt zelf naar een andere waarde", [
            ["De regelkring werkt hier niet meer", "De kring werkt wel: de temperatuur volgt de nieuwe ingestelde waarde."],
            ["De terugkoppeling is van negatief positief geworden", "De afwijking van de nieuwe ingestelde waarde wordt juist kleiner, dus de terugkoppeling is negatief."],
            ["De temperatuur keert vanzelf terug naar de oude waarde", "Zolang de nieuwe ingestelde waarde geldt, blijft de temperatuur daar in de buurt."],
          ]),
        ],
        explanation: "Bij koorts verschuift de ingestelde waarde en regelt het lichaam actief naar die nieuwe waarde. Bij oververhitting door de omgeving blijft de ingestelde waarde gelijk. De sterkte k was constant.",
      };
    }),
    {
      modeId: "03", difficulty: 2, stem: "Persoon P heeft een temperatuur van 38,0 °C door inspanning, bij een ingestelde waarde van 37,0 °C. Persoon Q heeft ook 38,0 °C, maar bij een ingestelde waarde van 39,0 °C door beginnende koorts.",
      context: "Vergelijk elke reactie met die van iemand die precies op zijn ingestelde waarde zit. De omgeving is voor iedereen gelijk.",
      steps: [
        voorspel("voorspelling", "Voorspel de reactie van de regelkring.", [
          ["Doorbloeding van de huid bij P", "up", "P zit boven zijn ingestelde waarde en geeft via de huid meer warmte af."],
          ["Doorbloeding van de huid bij Q", "down", "Q zit onder zijn ingestelde waarde en houdt warmte vast."],
        ], "Je voorspelling staat vast."),
        keuze("conclusie", "Wie van de twee heeft het koud?", "Alleen Q, want die zit onder zijn ingestelde waarde", [
          ["Alleen P, want die verliest de meeste warmte", "P verliest warmte omdat hij boven zijn ingestelde waarde zit. Hij heeft het warm."],
          ["Allebei, want hun temperatuur is even hoog", "De reactie hangt af van het verschil met de ingestelde waarde, niet van de temperatuur alleen."],
          ["Geen van beiden, want 38,0 °C is hoger dan normaal", "Bij een verhoogde ingestelde waarde voelt 38,0 °C toch te koud."],
        ]),
      ],
      explanation: "De regelkring reageert op het verschil met de ingestelde waarde. Dezelfde temperatuur kan daardoor tegengestelde reacties geven.",
    },
  ]],

  [["sterkte", 6, "negatief", "Negatieve terugkoppeling", "Sterkte van negatieve terugkoppeling", ["versterkingsfactor", "gain"], ["terugkoppeling"], BRON], [
    {
      modeId: "03", difficulty: 3, stem: "Twee regelkringen krijgen twee uur lang dezelfde verstoring. Kring A is al doorgerekend. Bij kring B is de terugkoppeling twee keer zo sterk.",
      context: `Constant blijven: de ingestelde waarde (37,0 °C) en de verstoring (0,03 °C per minuut, van minuut 0 tot 120). k is 0,03 per minuut bij A en 0,06 bij B. ${GELDIG}`,
      figures: [temp("verloop", "Twee regelkringen met dezelfde verstoring", [setpoint(37, 240),
        { id: "b", label: "Kring B", points: reeks((t) => regelkring(sterk, t), 0, 240, 240), after: "voorspelling" },
        { id: "a", label: "Kring A", points: reeks((t) => regelkring(zwak, t), 0, 240, 240) }], 240)],
      steps: [
        voorspel("voorspelling", "Vergelijk kring B met kring A.", [
          ["Afwijking op minuut 120", "down", "Een sterkere tegenreactie maakt al bij een kleinere afwijking evenwicht met de verstoring."],
          ["Tijd tot de afwijking na minuut 120 is gehalveerd", "down", "Een grotere k corrigeert per minuut een groter deel van de afwijking."],
        ], "Je voorspelling staat vast. Kring B is nu zichtbaar."),
        aflezen("tijdstip", "Zet de aflezer op het tijdstip waarop de afwijking van kring B na het stoppen van de verstoring is gehalveerd.", "verloop", 120 + halveringstijd(0.06), 4, "Begin bij minuut 120 en zoek op curve B het punt halverwege tussen de top en de stippellijn."),
        getal("uitkomst", "Bij een blijvende verstoring is de afwijking gelijk aan verstoring / k. Bereken die voor kring B.", blijvendeAfwijking(0.03, 0.06), "°C", 2, "Deel 0,03 °C per minuut door 0,06 per minuut."),
      ],
      explanation: "Sterkere negatieve terugkoppeling geeft een kleinere blijvende afwijking en een sneller herstel. Zolang de verstoring duurt, blijft er een afwijking. Ingestelde waarde en verstoring waren constant.",
    },
    {
      modeId: "03", difficulty: 2, stem: "In een regelkring valt de helft van de effectoren uit. De sterkte k daalt daardoor van 0,04 naar 0,02 per minuut. De verstoring van 0,02 °C per minuut blijft aanhouden.",
      context: `Constant blijven: de ingestelde waarde en de verstoring. In het nieuwe evenwicht geldt: afwijking = verstoring / k. ${GELDIG}`,
      steps: [
        voorspel("voorspelling", "Vergelijk het nieuwe evenwicht met het oude.", [
          ["Afwijking van de ingestelde waarde", "up", "Met een zwakkere reactie is een grotere afwijking nodig om dezelfde verstoring op te vangen."],
          ["Tegenreactie in °C per minuut", "same", "In evenwicht is de tegenreactie precies even groot als de verstoring, en die bleef gelijk."],
        ], "Je voorspelling staat vast. Reken de nieuwe afwijking uit."),
        getal("uitkomst", "Bereken de afwijking in het nieuwe evenwicht.", blijvendeAfwijking(0.02, 0.02), "°C", 1, "Gebruik de nieuwe k: 0,02 gedeeld door 0,02."),
      ],
      explanation: "In evenwicht heft de tegenreactie de verstoring op. Bij een halve k is daarvoor een twee keer zo grote afwijking nodig: van 0,5 naar 1,0 °C.",
    },
  ]],

  [["positief", 6, "positief", "Positieve terugkoppeling", "Positieve terugkoppeling", ["zelfversterking", "positieve feedback"], ["terugkoppeling"], BRON], [
    {
      modeId: "03", difficulty: 2, stem: "In een fictief stollingsmodel activeert elk actief eiwit nieuwe eiwitten. Bij de start is 2% actief. Er is geen remming.",
      context: "Constant blijven: de activeringssnelheid (0,5 per seconde) en de totale hoeveelheid eiwit. Model: dx/dt = 0,5 · x · (1 − x/100). Het laat alleen het principe zien en is geen model van echte stolling.",
      figures: [figuur("groei", "Actief eiwit in de tijd", ["Tijd", "s", 0, 20, 2], ["Actief eiwit", "%", 0, 100, 20], [
        { id: "start", label: "Uitgangswaarde", points: [[0, S1.x0], [20, S1.x0]], dashed: true },
        { id: "x", label: "Actief eiwit", points: reeks((t) => zelfversterking(S1.x0, S1.a, S1.max, t), 0, 20), after: "voorspelling" }])],
      steps: [
        voorspel("voorspelling", "Vergelijk met het moment van de start.", [
          ["Hoeveelheid actief eiwit na 5 seconden", "up", "Elk actief eiwit maakt nieuwe actieve eiwitten."],
          ["Activering per seconde na 5 seconden", "up", "Er zijn dan meer actieve eiwitten die elk weer nieuwe activeren."],
        ], "Je voorspelling staat vast. De doorgerekende curve is nu zichtbaar."),
        aflezen("tijdstip", "Zet de aflezer op het tijdstip waarop de curve het steilst loopt.", "groei", piekTijd, 1.2, "De curve is het steilst halverwege, bij 50% actief eiwit."),
        keuze("conclusie", "Waardoor vlakt deze curve uiteindelijk af?", "Er is bijna geen inactief eiwit meer over", [
          ["De terugkoppeling is negatief geworden", "Actief eiwit blijft activering bevorderen. Alleen de voorraad raakt op."],
          ["De ingestelde waarde is bereikt", "Dit model heeft geen ingestelde waarde."],
          ["De activeringssnelheid is verlaagd", "De activeringssnelheid was in dit scenario constant."],
        ]),
      ],
      explanation: "Bij positieve terugkoppeling versterkt de reactie de verandering. Het proces eindigt pas door uitputting of een ingreep van buiten. De activeringssnelheid en de totale voorraad waren constant.",
    },
    {
      modeId: "06", difficulty: 2, stem: "Twee kringen krijgen op tijdstip 0 een kleine verstoring van 1%. De grafiek toont hoe groot de afwijking daarna is.",
      context: "Beide curven zijn berekend. Constant blijven de eigenschappen van beide kringen.",
      figures: [figuur("twee", "Afwijking na een kleine verstoring", ["Tijd", "s", 0, 24, 4], ["Afwijking", "%", 0, 100, 25], [
        { id: "a", label: "Kring A", points: reeks((t) => zelfversterking(S2.x0, S2.a, S2.max, t), 0, 24) },
        { id: "b", label: "Kring B", points: reeks((t) => Math.exp(-0.4 * t), 0, 24) }])],
      steps: [
        aflezen("tijdstip", "Zet de aflezer op het tijdstip waarop de afwijking van kring A 50% is.", "twee", halfA, 1, "Zoek 50% op de verticale as en ga horizontaal naar curve A."),
        keuze("conclusie", "Welke uitspraak past bij de twee curven?", "Alleen A heeft positieve terugkoppeling", [
          ["Alleen B heeft positieve terugkoppeling", "Bij B dooft de afwijking uit. Dat past bij negatieve terugkoppeling."],
          ["Beide hebben positieve terugkoppeling", "Bij B wordt de afwijking kleiner, dus wordt zij niet versterkt."],
          ["Beide hebben negatieve terugkoppeling", "Bij A groeit een afwijking van 1% uit tot bijna 100%."],
        ]),
      ],
      explanation: "Let op wat er met een kleine afwijking gebeurt. Wordt zij groter, dan is de terugkoppeling positief; dooft zij uit, dan is die negatief.",
    },
    {
      modeId: "03", difficulty: 1, stem: "Tijdens de bevalling drukt het hoofd van het kind op de baarmoedermond. Die rek stimuleert de afgifte van oxytocine, en oxytocine versterkt de weeën.",
      context: "Bekijk de kring terwijl de ontsluiting vordert en het kind nog niet geboren is.",
      steps: [
        voorspel("voorspelling", "De druk op de baarmoedermond neemt iets toe. Voorspel het vervolg in de kring.", [
          ["Afgifte van oxytocine", "up", "Meer rek van de baarmoedermond geeft meer oxytocine."],
          ["Kracht van de weeën", "up", "Oxytocine versterkt de contracties van de baarmoeder."],
          ["Druk op de baarmoedermond daarna", "up", "Sterkere weeën drukken het hoofd harder op de baarmoedermond."],
        ], "Je voorspelling staat vast."),
        keuze("conclusie", "Wat beëindigt deze kring?", "De geboorte, want dan valt de rek weg", [
          ["De toename van oxytocine zelf", "Meer oxytocine houdt de kring juist gaande."],
          ["Het bereiken van een ingestelde weeënkracht", "Een ingestelde waarde hoort bij negatieve terugkoppeling."],
          ["De toename van de druk op de baarmoedermond", "Meer druk versterkt de kring verder."],
        ]),
      ],
      explanation: "Elke stap versterkt de volgende en uiteindelijk ook het begin van de kring. Zo'n proces stopt pas als de prikkel verdwijnt.",
    },
  ]],

  [["vertraging", 6, "tijdgedrag", "Vertraging en schommeling", "Vertraging in negatieve terugkoppeling", ["oscillatie", "schommeling door vertraging"], ["terugkoppeling", "grafiek"], ["eigen-berekening"]], [
    ...([[0.65, 2, 24, a1, a2], [0.45, 3, 36, b1, b2]] as const).map(([k, tau, tot, p1, p2]): Opgave => ({
      modeId: "06", difficulty: 3, stem: "Een waterbad in het lab wordt op tijdstip 0 plotseling 1 °C te warm. De thermostaat corrigeert, maar reageert met vertraging op de gemeten temperatuur.",
      context: `Constant blijven: de ingestelde temperatuur, de sterkte (${nl(k, 2)} per minuut) en de vertraging (${tau} minuten). Model: dx/dt = −k · x(t − vertraging), exact doorgerekend. Technisch voorbeeld, geen meting aan een patiënt.`,
      figures: [badGrafiek(k, tau, tot)],
      steps: [
        aflezen("periode", `Begrens één volledige schommeling: van de eerste top na minuut ${tau * 2} tot de volgende top.`, "bad", [p1, p2], tot / 30, "Meet van top tot top. Van top naar dal is maar een halve schommeling."),
        getal("duur", "Hoe lang duurt één volledige schommeling?", p2 - p1, "min", 0, "Trek het eerste tijdstip af van het tweede.", { tolerance: tot / 20, altUnits: [{ unit: "s", factor: 1 / 60 }], rounding: `Rond af op een hele minuut. Een afleesfout tot ${nl(tot / 20, 1)} minuten telt nog goed.` }),
        keuze("conclusie", "Waarom schiet de temperatuur door de ingestelde waarde heen?", "De correctie hoort bij een eerdere, grotere afwijking", [
          ["De ingestelde waarde schommelt mee", "De ingestelde temperatuur is constant."],
          ["De terugkoppeling is positief", "De schommelingen worden kleiner. De correctie werkt de afwijking dus tegen."],
          ["De thermostaat stopt bij elke nuldoorgang", "De thermostaat blijft corrigeren, maar op verouderde informatie."],
        ]),
      ],
      explanation: "Door de vertraging gaat de correctie door terwijl de afwijking al weg is. Zo ontstaan schommelingen. Sterkte en vertraging waren constant.",
    })),
    {
      modeId: "03", difficulty: 3, stem: "Een thermostaat met negatieve terugkoppeling meet de temperatuur bijna zonder vertraging en keert rustig terug naar de ingestelde waarde. Daarna wordt de sensor vervangen door een veel tragere.",
      context: "Constant blijven: de ingestelde temperatuur, de sterkte van de correctie en de grootte van de verstoring. De nieuwe vertraging is zo lang dat er uitdovende schommelingen ontstaan.",
      steps: [
        voorspel("voorspelling", "Vergelijk de tragere sensor met de snelle, na dezelfde verstoring.", [
          ["Doorschieten voorbij de ingestelde waarde", "up", "De correctie loopt nog door als de afwijking al nul is."],
          ["Temperatuur waarop het systeem uiteindelijk uitkomt", "same", "De schommelingen doven uit rond dezelfde ingestelde temperatuur."],
        ], "Je voorspelling staat vast."),
        keuze("conclusie", "Welke aanpassing maakt de schommelingen kleiner?", "Een zwakkere correctie bij dezelfde vertraging", [
          ["Een sterkere correctie bij dezelfde vertraging", "Een sterkere reactie op verouderde informatie schiet juist verder door."],
          ["Een hogere ingestelde temperatuur", "Dat verplaatst alleen de waarde waar het systeem omheen schommelt."],
          ["Een nog tragere sensor", "Meer vertraging vergroot het doorschieten."],
        ]),
      ],
      explanation: "Schommelingen ontstaan door de combinatie van sterke correctie en lange vertraging. Minder sterk of sneller regelen dempt ze.",
    },
  ]],
];
