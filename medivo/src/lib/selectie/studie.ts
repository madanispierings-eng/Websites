import { Rng } from "./rng";

/**
 * The study-skills test (NOA's MPT-BS Studie): statements about yourself as a student on ten scales.
 * The scale names and what each measures come from NOA's public description and sample report; the
 * statements, explanations and scoring here are our own.
 */
export type ScaleId = "regels" | "discipline" | "aanpassen" | "vertrouwen" | "extravert" | "integer" | "creatief" | "initiatief" | "leergierig" | "sociaal";

export type Scale = {
  id: ScaleId;
  title: string;
  /** What the scale measures. */
  measures: string;
  high: string;
  low: string;
  /** Why a medical school would value it. */
  why: string;
  /** How sure we are that a high score helps: "zeker" when NOA's text and study research point the same way. */
  certainty: "zeker" | "waarschijnlijk" | "onzeker";
  note?: string;
};

export const scales: Scale[] = [
  { id: "discipline", title: "Zelfdiscipline", certainty: "zeker",
    measures: "Hoe makkelijk je zelf begint met studeren en of je doorgaat tot het af is.",
    high: "Je begint op tijd, houdt je aan je planning en bent ruim voor een toets klaar.",
    low: "Je stelt uit en hebt druk van buiten nodig om te beginnen.",
    why: "Geneeskunde heeft veel stof en weinig controle. In onderzoek onder geneeskundestudenten hangt juist deze eigenschap samen met studieresultaten." },
  { id: "regels", title: "Regels en ordelijkheid", certainty: "zeker",
    measures: "Hoe belangrijk je regels en afspraken vindt en hoe gestructureerd je werkt.",
    high: "Je houdt je aan afspraken, werkt netjes en hebt overzicht over wat er moet gebeuren.",
    low: "Je bepaalt liever zelf hoe het gaat en verliest soms het overzicht.",
    why: "In een ziekenhuis hangen veiligheid en samenwerking af van protocollen en nauwkeurig werken." },
  { id: "integer", title: "Integer studiegedrag", certainty: "zeker",
    measures: "Hoe eerlijk en oprecht je bent tegen medestudenten en de opleiding.",
    high: "Je bent eerlijk, ook als dat je iets kost, en je geeft fouten toe.",
    low: "Je neemt het minder nauw als niemand het merkt.",
    why: "Een arts moet fouten kunnen melden en patiënten eerlijk informeren. In onderzoek onder studenten hing een hoge score samen met minder ongewenst studiegedrag." },
  { id: "leergierig", title: "Leergierigheid", certainty: "zeker",
    measures: "Hoe belangrijk je het vindt om nieuwe kennis en vaardigheden te leren.",
    high: "Je zoekt moeilijke stof op en gaat door tot je het begrijpt.",
    low: "Je leert wat nodig is voor de toets en stopt daar.",
    why: "Medische kennis verandert steeds. Een arts blijft het hele leven leren." },
  { id: "initiatief", title: "Initiatief", certainty: "zeker",
    measures: "Hoe actief je bent in je studie en of je zelf de eerste stap zet.",
    high: "Je pakt dingen op zonder dat iemand het vraagt.",
    low: "Je wacht af en laat anderen beginnen.",
    why: "Veel onderwijs is in kleine groepen. Dat werkt alleen als studenten zelf iets inbrengen." },
  { id: "vertrouwen", title: "Zelfvertrouwen", certainty: "waarschijnlijk",
    measures: "Hoeveel zorgen je je maakt over je studie en hoe rustig je blijft als iets tegenzit.",
    high: "Je blijft kalm, kunt met druk omgaan en vertrouwt erop dat je het aankunt.",
    low: "Je piekert veel, raakt snel gespannen en twijfelt aan jezelf.",
    why: "De studie en het beroep geven druk en tegenslag. Leiden noemt zelfvertrouwen zelf als onderzochte eigenschap." },
  { id: "aanpassen", title: "Aanpassingsvermogen", certainty: "waarschijnlijk",
    measures: "Hoe je reageert op veranderingen in je studie.",
    high: "Je past je makkelijk aan een nieuw rooster, een nieuwe groep of een andere werkvorm aan.",
    low: "Je raakt uit je doen als iets anders loopt dan gepland.",
    why: "Roosters, groepen en later afdelingen en diensten wisselen steeds. Leiden noemt aanpassingsvermogen in een bezwaarzaak als eigenschap die de test meet." },
  { id: "sociaal", title: "Vriendelijk en sociaal gedrag", certainty: "waarschijnlijk",
    measures: "Hoe je tegenover andere studenten staat.",
    high: "Je helpt anderen, houdt rekening met gevoelens en gaat uit van goede bedoelingen.",
    low: "Je richt je vooral op jezelf en ergert je snel aan fouten van anderen.",
    why: "Samenwerken en goed omgaan met mensen is de kern van het vak." },
  { id: "extravert", title: "Extravert studiegedrag", certainty: "onzeker",
    measures: "Of je tijdens je studie meer naar buiten of meer naar binnen gericht bent.",
    high: "Je geeft in een groep je mening en legt makkelijk contact.",
    low: "Je houdt je mening voor je en werkt het liefst alleen.",
    why: "In werkgroepen en met patiënten moet je durven praten.",
    note: "Rustige studenten kunnen uitstekende artsen zijn. Of een heel hoge score meer oplevert dan een gemiddelde, is niet bekend." },
  { id: "creatief", title: "Creativiteit", certainty: "onzeker",
    measures: "Of je van aanpak wisselt of het liefst op een vertrouwde manier werkt.",
    high: "Je bedenkt nieuwe oplossingen en probeert andere manieren van leren.",
    low: "Je voert het liefst een bestaand plan uit op de manier die je kent.",
    why: "Niet elk probleem past in een protocol. Soms moet je een andere aanpak bedenken.",
    note: "NOA beschrijft beide kanten neutraal. Of hoger hier beter is, is niet bekend." },
];

export const getScale = (id: ScaleId) => scales.find((s) => s.id === id)!;

export type Statement = {
  id: string;
  scale: ScaleId;
  text: string;
  /** 1 = agreeing scores high, -1 = agreeing scores low (a reversed statement). */
  key: 1 | -1;
  why: string;
  /** Statements 1-2 and 3-4 of a scale ask the same thing the other way round. */
  pair: string | null;
};

const raw: Record<ScaleId, [string, 1 | -1, string][]> = {
  discipline: [
    ["Ik begin uit mezelf op tijd met leren voor een toets.", 1, "Zelf beginnen is precies wat NOA bij deze schaal beschrijft."],
    ["Ik begin pas met leren als de toets heel dichtbij is.", -1, "Uitstellen tot het moet wijst op weinig zelfdiscipline. Bij veel stof kom je dan tijd tekort."],
    ["Als ik een planning maak voor mijn studie, houd ik me eraan.", 1, "Een plan maken is makkelijk. Het gaat erom dat je het ook uitvoert."],
    ["Van mijn studieplanning komt meestal weinig terecht.", -1, "Dit zegt dat je plannen niet uitvoert, dus dat de discipline ontbreekt."],
    ["Ik leg mijn telefoon weg als ik ga studeren.", 1, "Je haalt afleiding zelf weg. Dat is discipline in gedrag."],
    ["Als een hoofdstuk saai is, stop ik er snel mee.", -1, "Doorgaan bij saaie stof is een goede maat voor discipline. In elk blok zit stof die je minder boeit."],
    ["Ik maak een opdracht af, ook als ik er geen zin meer in heb.", 1, "Afmaken wat je begint laat doorzettingsvermogen zien."],
    ["Ik zeg een afspraak met vrienden af als ik nog niet klaar ben voor een belangrijke toets.", 1, "Je zet het belangrijkste eerst. Dat hoeft niet altijd, maar wel als het nodig is."],
  ],
  regels: [
    ["Ik weet altijd precies welke opdrachten ik nog moet inleveren.", 1, "Overzicht over je studietaken is een kern van deze schaal."],
    ["Ik verlies soms het overzicht over wat ik voor mijn studie moet doen.", -1, "Overzicht kwijt zijn hoort bij een lage score op ordelijkheid."],
    ["Ik vind het belangrijk dat iedereen zich aan de afspraken van de opleiding houdt.", 1, "Je hecht waarde aan regels. Dat is de andere helft van deze schaal."],
    ["Regels van een opleiding zijn voor mij meer een advies dan een verplichting.", -1, "Dit laat zien dat je regels los opvat. In de zorg kan dat gevaarlijk zijn."],
    ["Mijn aantekeningen zijn netjes geordend.", 1, "Gestructureerd werken zie je terug in kleine dingen zoals je aantekeningen."],
    ["Ik lees de instructies van een opdracht voordat ik begin.", 1, "Eerst lezen en dan doen voorkomt fouten. Het laat zien dat je zorgvuldig werkt."],
    ["Ik lever weleens iets in zonder het na te kijken.", -1, "Niet controleren wijst op minder zorgvuldig werken."],
    ["Ik kom liever vijf minuten te vroeg dan één minuut te laat in een werkgroep.", 1, "Op tijd komen is een afspraak met de hele groep."],
  ],
  integer: [
    ["Als ik een fout heb gemaakt in een groepsopdracht, vertel ik dat aan de groep.", 1, "Fouten toegeven, ook als het vervelend is, is oprecht gedrag."],
    ["Als niemand mijn fout in een groepsopdracht merkt, zeg ik er niets over.", -1, "Zwijgen omdat het niet opvalt is het tegendeel van oprecht. Een arts moet fouten juist melden."],
    ["Ik zet mijn naam alleen onder werk waaraan ik echt heb meegedaan.", 1, "Je claimt niets wat niet van jou is."],
    ["Ik vind het niet erg als mijn naam onder een opdracht staat waar ik weinig aan heb gedaan.", -1, "Je laat anderen denken dat je meer deed. Dat is oneerlijk tegen de groep en de docent."],
    ["Als iemand mij oude antwoorden van een toets aanbiedt die ik niet mag gebruiken, sla ik dat af.", 1, "Je houdt je aan de regels, ook als je er voordeel van zou hebben."],
    ["Een klein leugentje tegen een docent om uitstel te krijgen vind ik niet erg.", -1, "Ook een kleine leugen om er beter van te worden scoort laag op integriteit."],
    ["Als ik per ongeluk te veel punten krijg, meld ik dat.", 1, "Eerlijk zijn als het je iets kost is de sterkste vorm van integer gedrag."],
    ["Ik geef eerlijk aan wanneer ik iets niet heb voorbereid.", 1, "Je doet je niet beter voor dan je bent."],
  ],
  leergierig: [
    ["Als ik iets niet begrijp, zoek ik door tot ik het snap.", 1, "NOA noemt moeite doen om iets te begrijpen als kenmerk van leergierigheid."],
    ["Als ik iets niet meteen begrijp, sla ik het liever over.", -1, "Moeilijke stof overslaan wijst op weinig leergierigheid."],
    ["Ik lees weleens iets extra's over een onderwerp uit de les, ook als het niet op de toets komt.", 1, "Je leert omdat je het wilt weten, niet alleen voor het cijfer."],
    ["Ik leer alleen wat op de toets komt.", -1, "Dit is efficiënt, maar het laat zien dat je leert voor het cijfer en niet voor de kennis."],
    ["Ik vind het leuk om iets nieuws te leren, ook als het moeilijk is.", 1, "Plezier in moeilijke stof is een sterk teken van leergierigheid."],
    ["Ik kies liever een makkelijk onderwerp dan een onderwerp waar ik veel van leer.", -1, "Je kiest gemak boven leren."],
    ["Na een toets wil ik weten waarom een antwoord fout was.", 1, "Je gebruikt fouten om te leren."],
    ["Ik stel in de les vragen omdat ik iets echt wil weten.", 1, "Uit nieuwsgierigheid vragen stellen is leergierig gedrag."],
  ],
  initiatief: [
    ["Bij een groepsopdracht doe ik vaak het eerste voorstel.", 1, "NOA beschrijft een hoge score als: de eerste stap zetten."],
    ["Bij een groepsopdracht wacht ik af wat anderen voorstellen.", -1, "Afwachten is het tegendeel van initiatief."],
    ["Als een opdracht onduidelijk is, ga ik zelf naar de docent.", 1, "Je lost het probleem op in plaats van te wachten."],
    ["Als een opdracht onduidelijk is, wacht ik tot iemand anders het navraagt.", -1, "Je laat de actie aan een ander over."],
    ["Ik doe naast de lessen graag mee aan extra activiteiten van de opleiding.", 1, "NOA kijkt bij deze schaal ook naar hoeveel studieactiviteiten je onderneemt."],
    ["Als er een taak blijft liggen, pak ik die op.", 1, "Je ziet wat nodig is en doet het."],
    ["Ik doe wat er gevraagd wordt en niet meer.", -1, "Je voert uit, maar je onderneemt niets zelf."],
    ["Ik vraag uit mezelf om feedback op mijn werk.", 1, "Zelf om feedback vragen is een actieve houding."],
  ],
  vertrouwen: [
    ["Als ik een onvoldoende haal, blijf ik rustig en kijk ik wat ik anders kan doen.", 1, "Kalm blijven bij tegenslag is wat NOA bij een hoge score beschrijft."],
    ["Van een onvoldoende ben ik dagenlang van slag.", -1, "Lang van slag zijn wijst op veel zorgen over je studie."],
    ["Ik vertrouw erop dat ik een zware toetsweek aankan.", 1, "Je denkt dat je de druk aankunt."],
    ["Voor een toetsweek pieker ik vaak of ik het wel haal.", -1, "Piekeren over je studie is precies wat deze schaal in de andere richting meet."],
    ["Ik durf een vraag te beantwoorden als ik het antwoord niet helemaal zeker weet.", 1, "Je durft een fout te maken. Dat vraagt zelfvertrouwen."],
    ["Tijdens een toets raak ik in paniek als ik een vraag niet weet.", -1, "Paniek onder druk hoort bij een lage score."],
    ["Kritiek op mijn werk kan ik goed gebruiken.", 1, "Je ziet kritiek als hulp en niet als aanval."],
    ["Ik denk vaak dat anderen beter zijn in studeren dan ik.", -1, "Jezelf steeds lager inschatten dan anderen wijst op weinig zelfvertrouwen."],
  ],
  aanpassen: [
    ["Als mijn rooster op het laatste moment verandert, pas ik me makkelijk aan.", 1, "NOA noemt dit bijna letterlijk: makkelijk omgaan met veranderingen in je studie."],
    ["Een plotselinge verandering in mijn rooster verpest mijn dag.", -1, "Een kleine verandering heeft een groot effect op je. Dat is weinig flexibel."],
    ["Ik vind het prima om met een nieuwe groep samen te werken.", 1, "Nieuwe werkgroepen zijn een vast onderdeel van de opleiding."],
    ["Ik werk het liefst altijd met dezelfde mensen.", -1, "Begrijpelijk, maar het laat zien dat je liever niet wisselt."],
    ["Als mijn manier van leren niet werkt, probeer ik een andere.", 1, "Je past je gedrag aan als de situatie daarom vraagt."],
    ["Ik houd van afwisseling in lessen en werkvormen.", 1, "Plezier in afwisseling hoort bij een hoge score."],
    ["Ik vind het lastig als een docent anders lesgeeft dan ik gewend ben.", -1, "Moeite met een andere werkvorm wijst op minder aanpassingsvermogen."],
    ["Als plannen veranderen, zoek ik rustig naar een nieuwe oplossing.", 1, "Je blijft rustig en gaat verder."],
  ],
  sociaal: [
    ["Ik help medestudenten graag als zij iets niet begrijpen.", 1, "Helpen zonder er iets voor terug te verwachten noemt NOA bij deze schaal."],
    ["Als een medestudent hulp vraagt, denk ik eerst aan mijn eigen tijd.", -1, "Je belang gaat voor. Soms is dat nodig, maar het scoort lager op deze schaal."],
    ["Ik ga ervan uit dat medestudenten goede bedoelingen hebben.", 1, "Vertrouwen in anderen is een onderdeel van deze schaal."],
    ["Ik controleer liever alles, want medestudenten doen het toch vaak niet goed.", -1, "Dit laat weinig vertrouwen in anderen zien."],
    ["Ik merk het als iemand in mijn groep zich niet prettig voelt.", 1, "Je let op gevoelens van anderen."],
    ["Ik erger me snel aan medestudenten die fouten maken.", -1, "Geduld met fouten van anderen hoort bij een hoge score."],
    ["Bij onenigheid in een groep zoek ik een oplossing waar iedereen mee verder kan.", 1, "Je lost ruzie op en houdt rekening met iedereen."],
    ["Ik zeg het op een vriendelijke manier als iemand zijn taak niet doet.", 1, "Je bent duidelijk en houdt het toch prettig."],
  ],
  extravert: [
    ["In een werkgroep zeg ik wat ik ervan vind.", 1, "Je mening geven in een groep is de kern van deze schaal."],
    ["In een werkgroep houd ik mijn mening meestal voor me.", -1, "Je bent dan meer naar binnen gericht."],
    ["Ik stap makkelijk op studenten af die ik niet ken.", 1, "Makkelijk contact leggen hoort bij een hoge score."],
    ["Ik vind het moeilijk om een gesprek te beginnen met iemand die ik niet ken.", -1, "Dit wijst op meer terughoudend gedrag."],
    ["Ik vind het leuk om een presentatie te geven.", 1, "Je vindt het prettig als de aandacht op jou is gericht."],
    ["Ik studeer het liefst helemaal alleen.", -1, "Alleen werken past bij een naar binnen gerichte student."],
    ["Ik krijg energie van samen studeren.", 1, "Energie krijgen van anderen is typisch extravert."],
    ["Ik kom voor mezelf op als ik het niet eens ben met een beoordeling.", 1, "Opkomen voor je eigen rechten noemt NOA bij deze schaal."],
  ],
  creatief: [
    ["Ik bedenk graag nieuwe manieren om stof te onthouden.", 1, "Zelf nieuwe manieren bedenken hoort bij een hoge score."],
    ["Ik leer altijd op dezelfde manier.", -1, "Vasthouden aan één aanpak is de andere kant van de schaal."],
    ["Bij een onverwacht probleem bedenk ik snel verschillende oplossingen.", 1, "NOA noemt oplossingen bedenken voor onverwachte problemen."],
    ["Bij een onverwacht probleem weet ik vaak niet wat ik moet doen.", -1, "Moeite met onverwachte problemen past bij een lage score."],
    ["Ik verzin graag een eigen invulling van een opdracht.", 1, "Originele ideeën horen bij creativiteit."],
    ["Ik volg liever een voorbeeld dan dat ik zelf iets bedenk.", -1, "Je kiest de vertrouwde weg."],
    ["Ik leg verbanden tussen verschillende vakken.", 1, "Stof op een nieuwe manier combineren is creatief denken."],
    ["Ik probeer regelmatig een andere aanpak uit bij het studeren.", 1, "Wisselen van aanpak is letterlijk wat NOA hier meet."],
  ],
};

export const statements: Statement[] = scales.flatMap((s) => raw[s.id].map(([text, key, why], i) => ({
  id: `${s.id}-${i + 1}`, scale: s.id, text, key, why, pair: i < 4 ? `${s.id}-${i < 2 ? 1 : 2}` : null,
})));

/** The five choices NOA shows in its own brochure of the general version of this questionnaire. */
export const answerLabels = ["Helemaal oneens", "Oneens", "Niet eens, niet oneens", "Eens", "Helemaal eens"] as const;

/** 1-5 on the scale itself: a reversed statement counts the other way round. */
export const points = (s: Pick<Statement, "key">, answer: number) => (s.key === 1 ? answer : 6 - answer);

export type Verdict = "hoog" | "midden" | "laag";
export const verdict = (p: number): Verdict => (p >= 4 ? "hoog" : p === 3 ? "midden" : "laag");

export function profile(answers: Record<string, number>) {
  return scales.map((scale) => {
    const own = statements.filter((s) => s.scale === scale.id && answers[s.id]);
    const mean = own.length ? own.reduce((t, s) => t + points(s, answers[s.id]), 0) / own.length : null;
    return { scale, mean, n: own.length };
  });
}

/** Pairs that ask the same thing the other way round, with answers that do not fit together. */
export function contradictions(answers: Record<string, number>) {
  const pairs = new Map<string, Statement[]>();
  for (const s of statements) if (s.pair && answers[s.id]) pairs.set(s.pair, [...(pairs.get(s.pair) ?? []), s]);
  const full = [...pairs.values()].filter((p) => p.length === 2);
  return { total: full.length, off: full.filter(([a, b]) => verdict(points(a, answers[a.id])) !== verdict(points(b, answers[b.id])) && points(a, answers[a.id]) !== 3 && points(b, answers[b.id]) !== 3) };
}

/** The whole list in a mixed, fixed order. Two statements that ask the same are always at least two screens apart. */
export function mixedStatements(): Statement[] {
  for (let seed = 1; ; seed++) {
    const list = new Rng(seed).shuffle(statements);
    const at = new Map<string, number>();
    if (list.every((s, i) => { if (!s.pair) return true; const first = at.get(s.pair); at.set(s.pair, first ?? i); return first === undefined || i - first >= 10; })) return list;
  }
}

/** Situations: each option with how it comes across. Best = 3, fine = 2, weak = 1, wrong = 0. */
export type Situation = { id: string; scale: ScaleId; text: string; options: { text: string; score: 0 | 1 | 2 | 3; why: string }[] };

export const situations: Situation[] = [
  { id: "s1", scale: "sociaal", text: "Een groepsgenoot levert voor de derde keer niets in. De deadline is over twee dagen. Wat doe je?",
    options: [
      { text: "Je vraagt wat er aan de hand is en spreekt samen af wat vandaag nog kan.", score: 3, why: "Je bespreekt het rechtstreeks, toont interesse en zorgt dat het werk doorgaat." },
      { text: "Je doet zijn deel erbij en laat het erbij zitten.", score: 1, why: "Het werk komt af, maar het probleem blijft en je groepsgenoot leert er niets van." },
      { text: "Je mailt de docent meteen dat hij niets doet.", score: 1, why: "Melden kan nodig zijn, maar pas nadat je het zelf hebt besproken." },
      { text: "Je klaagt erover bij de andere groepsleden.", score: 0, why: "Praten over iemand lost niets op en maakt de sfeer slechter." },
    ] },
  { id: "s2", scale: "discipline", text: "Morgen heb je een tentamen. Je denkt dat je klaar bent. Vanavond is er een feest. Wat doe je?",
    options: [
      { text: "Je test jezelf nog een keer en gaat alleen kort langs als je de stof echt kent.", score: 3, why: "Je controleert eerst of je oordeel klopt en houdt ruimte voor ontspanning." },
      { text: "Je blijft thuis en herhaalt de hele avond en nacht alles.", score: 1, why: "Je bent plichtsgetrouw, maar zonder slaap presteer je slechter. Goed plannen hoort ook bij discipline." },
      { text: "Je gaat, want je hebt genoeg gedaan.", score: 1, why: "Misschien klopt dat, maar je hebt het niet gecontroleerd." },
      { text: "Je gaat en leert morgenochtend nog wat er ontbreekt.", score: 0, why: "Je schuift door wat je nu nog kunt doen." },
    ] },
  { id: "s3", scale: "integer", text: "Je krijgt een 8,2. Bij het nakijken zie je dat de docent zich heeft verteld: het moet een 7,4 zijn. Wat doe je?",
    options: [
      { text: "Je meldt het bij de docent.", score: 3, why: "Eerlijk zijn als het je iets kost is de duidelijkste vorm van integriteit." },
      { text: "Je wacht af of de docent het zelf merkt.", score: 1, why: "Je weet het en zegt niets. Dat is niet oprecht." },
      { text: "Je vertelt het alleen aan een vriend.", score: 0, why: "Een ander weet het nu, maar degene die het moet weten niet." },
      { text: "Je houdt het cijfer, want fouten vallen ook weleens in je nadeel uit.", score: 0, why: "Je praat een oneerlijk voordeel goed." },
    ] },
  { id: "s4", scale: "vertrouwen", text: "Je haalt een 4 voor je eerste tentamen, terwijl je hard hebt geleerd. Wat doe je?",
    options: [
      { text: "Je bekijkt welke vragen fout gingen en past je manier van leren aan.", score: 3, why: "Je blijft kalm en leert van de fout. Dat raakt ook aan leergierigheid en aanpassingsvermogen." },
      { text: "Je leert voor het volgende tentamen op dezelfde manier, maar langer.", score: 1, why: "Je zet door, maar je zoekt niet uit wat er misging." },
      { text: "Je vraagt je af of je wel geschikt bent voor de studie.", score: 1, why: "Twijfel is menselijk, maar één cijfer zegt weinig. Dit wijst op weinig vertrouwen." },
      { text: "Je vindt dat het tentamen oneerlijk was en gaat verder.", score: 0, why: "Je legt de oorzaak buiten jezelf en verandert niets." },
    ] },
  { id: "s5", scale: "initiatief", text: "Jullie groep zit al een kwartier stil bij een lastige opdracht. Niemand zegt iets. Wat doe je?",
    options: [
      { text: "Je stelt voor om de opdracht in stappen te verdelen en vraagt wie waar begint.", score: 3, why: "Je zet de eerste stap en betrekt de anderen erbij." },
      { text: "Je werkt de opdracht alleen uit en stuurt je antwoord rond.", score: 1, why: "Je onderneemt iets, maar je werkt niet samen." },
      { text: "Je zegt dat je het ook niet weet.", score: 1, why: "Eerlijk, maar de groep komt er niet verder mee." },
      { text: "Je wacht tot de docent langskomt.", score: 0, why: "Je laat de oplossing aan een ander over." },
    ] },
  { id: "s6", scale: "aanpassen", text: "Een uur voor je presentatie valt een teamlid ziek uit. Wat doe je?",
    options: [
      { text: "Je verdeelt het deel samen over de groep en laat de docent weten wat er is gebeurd.", score: 3, why: "Je past je snel aan, werkt samen en bent open over de situatie." },
      { text: "Je vraagt de docent of de presentatie kan worden verplaatst.", score: 2, why: "Een redelijke vraag, maar je kijkt eerst naar uitstel en niet naar wat zelf kan." },
      { text: "Je slaat dat deel over zonder iets te zeggen.", score: 0, why: "Er ontbreekt iets en je verzwijgt het." },
      { text: "Je belt het teamlid en vraagt of hij toch kan komen.", score: 1, why: "Je houdt vast aan het oude plan en houdt weinig rekening met de ander." },
    ] },
  { id: "s7", scale: "sociaal", text: "Je vindt het deel van een medestudent in jullie verslag onder de maat. Wat doe je?",
    options: [
      { text: "Je bespreekt met de schrijver wat beter kan en biedt aan om mee te kijken.", score: 3, why: "Je bent duidelijk, blijft vriendelijk en helpt." },
      { text: "Je herschrijft het zelf en laat het daarna zien.", score: 1, why: "Het verslag wordt beter, maar je passeert de ander." },
      { text: "Je zegt niets, want het is zijn verantwoordelijkheid.", score: 0, why: "Je vermijdt het gesprek en het verslag blijft matig." },
      { text: "Je vraagt de groep om over zijn stuk te stemmen.", score: 1, why: "Je maakt het openbaar terwijl een gesprek genoeg was." },
    ] },
  { id: "s8", scale: "leergierig", text: "In een college komt een begrip voorbij dat je niet snapt. De docent zegt dat het niet op het tentamen komt. Wat doe je?",
    options: [
      { text: "Je zoekt het kort op, omdat je wilt weten hoe het zit.", score: 3, why: "Je leert om het te begrijpen en besteedt er een passende hoeveelheid tijd aan." },
      { text: "Je zet het op een lijstje voor na het tentamen.", score: 2, why: "Je blijft nieuwsgierig en kiest eerst voor wat nu belangrijk is." },
      { text: "Je laat het zitten, want het telt niet mee.", score: 1, why: "Efficiënt, maar je leert alleen voor het cijfer." },
      { text: "Je ergert je dat de docent het noemt.", score: 0, why: "Je ziet nieuwe kennis als last." },
    ] },
  { id: "s9", scale: "regels", text: "Voor een practicum moet je een veiligheidsinstructie lezen. Je kent die van vorig jaar. Wat doe je?",
    options: [
      { text: "Je leest hem toch, want er kan iets veranderd zijn.", score: 3, why: "Je werkt zorgvuldig en houdt je aan de afspraak." },
      { text: "Je bladert er snel doorheen.", score: 2, why: "Je kijkt nog wel, maar je kunt een wijziging missen." },
      { text: "Je vinkt aan dat je hem hebt gelezen.", score: 0, why: "Je verklaart iets wat niet waar is. Dat raakt ook je integriteit." },
      { text: "Je vraagt een medestudent of er iets nieuws in staat.", score: 1, why: "Slim bedacht, maar je bent zelf verantwoordelijk." },
    ] },
  { id: "s10", scale: "integer", text: "Een vriend vraagt of hij je uitwerking mag overnemen. Hij heeft een zware week gehad. Wat doe je?",
    options: [
      { text: "Je zegt nee, maar je legt hem uit hoe je het hebt aangepakt.", score: 3, why: "Je blijft eerlijk tegen de opleiding en helpt je vriend toch." },
      { text: "Je raadt hem aan om uitstel te vragen.", score: 2, why: "Een eerlijke oplossing, maar je biedt zelf weinig hulp." },
      { text: "Je geeft hem je uitwerking en vraagt of hij de zinnen verandert.", score: 0, why: "Dat blijft fraude, voor jullie allebei." },
      { text: "Je zegt dat je de opdracht nog niet af hebt.", score: 0, why: "Je vermijdt het probleem met een leugen." },
    ] },
  { id: "s11", scale: "extravert", text: "In een werkgroep zijn twee studenten steeds aan het woord. Jij hebt een ander idee. Wat doe je?",
    options: [
      { text: "Je brengt je idee in en vraagt ook wat de stillere studenten vinden.", score: 3, why: "Je durft te spreken en geeft anderen ruimte." },
      { text: "Je vertelt je idee na afloop aan een van de twee.", score: 1, why: "Je idee komt over, maar de groep heeft er niets meer aan." },
      { text: "Je zegt niets, want zij weten er vast meer van.", score: 0, why: "Je houdt iets nuttigs achter en schat jezelf laag in." },
      { text: "Je onderbreekt hen en zegt dat zij te veel praten.", score: 1, why: "Je komt voor jezelf op, maar op een manier die de sfeer schaadt." },
    ] },
  { id: "s12", scale: "creatief", text: "Je hebt de spieren van de arm drie keer geleerd en je onthoudt ze nog steeds niet. Wat doe je?",
    options: [
      { text: "Je probeert iets anders, zoals de spieren op je eigen arm aanwijzen en benoemen.", score: 3, why: "Je merkt dat je aanpak niet werkt en bedenkt een andere." },
      { text: "Je vraagt een medestudent hoe die het leert.", score: 2, why: "Je zoekt een andere aanpak en leert van een ander." },
      { text: "Je leest het hoofdstuk nog een vierde keer.", score: 1, why: "Je zet door, maar met een aanpak die niet werkt." },
      { text: "Je hoopt dat er weinig vragen over komen.", score: 0, why: "Je geeft het op en laat het van geluk afhangen." },
    ] },
];

/** Harder situations: every option has something to say for it, so the weighing is what you practise. */
export const hardSituations: Situation[] = [
  { id: "h1", scale: "integer", text: "Jullie groepsverslag moet over een uur worden ingeleverd. Je ziet dat een groepsgenoot twee alinea's bijna letterlijk van een website heeft overgenomen. Wat doe je?",
    options: [
      { text: "Je belt je groepsgenoot en jullie herschrijven de alinea's samen met bronvermelding.", score: 3, why: "Je bespreekt het met de persoon zelf en levert eerlijk werk in. Het kost je misschien wat kwaliteit, maar niet je eerlijkheid." },
      { text: "Je haalt de alinea's weg, levert het verslag in en vertelt je groepsgenoot daarna wat je hebt gedaan en waarom.", score: 2, why: "Het verslag is eerlijk en je bent open. Je beslist alleen voor een ander, terwijl er nog tijd was om te bellen." },
      { text: "Je levert het verslag in en meldt het direct daarna bij de docent, zodat de groep de deadline haalt.", score: 1, why: "Je bent open, maar je levert bewust werk in waarvan je weet dat het niet klopt." },
      { text: "Je zet zelf snel een bronvermelding onder de tekst en zegt er niets over.", score: 1, why: "Een bron erbij maakt letterlijk overnemen nog niet goed. Je groepsgenoot weet ook niet dat het mis was." },
    ] },
  { id: "h2", scale: "sociaal", text: "Een medestudent vraagt je de avond voor een tentamen om hulp. Je bent zelf nog niet klaar met leren. Wat doe je?",
    options: [
      { text: "Je helpt een halfuur met het lastigste onderwerp en leert daarna zelf verder.", score: 3, why: "Je helpt echt en bewaakt je eigen voorbereiding. De grens is duidelijk." },
      { text: "Je zegt dat het vanavond niet lukt en stuurt je aantekeningen over dat onderwerp.", score: 2, why: "Je bent eerlijk en helpt een beetje. Er zit wel weinig persoonlijke aandacht in." },
      { text: "Je helpt zolang het nodig is, want een ander helpen gaat voor je eigen cijfer.", score: 1, why: "Heel sociaal, maar je verwaarloost je eigen verantwoordelijkheid. Morgen heb je zelf een probleem." },
      { text: "Je zegt dat iedereen zelf verantwoordelijk is voor zijn voorbereiding.", score: 0, why: "Daar zit iets in, maar je wijst iemand af zonder mee te denken." },
    ] },
  { id: "h3", scale: "discipline", text: "Je loopt twee colleges achter. Morgen is er een werkgroep waarvoor je een opdracht moet maken. Je hebt nog twee uur. Wat doe je?",
    options: [
      { text: "Je maakt de opdracht en plant morgen een vast moment om de colleges in te halen.", score: 3, why: "Je kiest wat nu telt en zorgt dat de achterstand niet blijft liggen." },
      { text: "Je haalt eerst de colleges in, omdat je de opdracht dan beter begrijpt, en maakt daarna wat nog lukt.", score: 2, why: "Een goede gedachte, maar je loopt het risico dat je onvoorbereid in de werkgroep zit." },
      { text: "Je doet van allebei een uur, zodat je overal iets aan hebt gedaan.", score: 1, why: "Het klinkt eerlijk verdeeld, maar je krijgt niets af." },
      { text: "Je vraagt een groepsgenoot om diens uitwerking, zodat je de colleges kunt inhalen.", score: 1, why: "Je gebruikt je tijd goed, maar iemand anders doet het werk dat jij moest doen." },
    ] },
  { id: "h4", scale: "regels", text: "In het practicum werkt je begeleider anders dan het protocol voorschrijft. Het gaat sneller en er lijkt niets mis te gaan. Wat doe je?",
    options: [
      { text: "Je vraagt de begeleider waarom er van het protocol wordt afgeweken.", score: 3, why: "Je neemt het protocol serieus en geeft de ander de kans om het uit te leggen. Misschien is er een goede reden." },
      { text: "Je werkt zelf volgens het protocol en zegt na afloop tegen de begeleider dat je een verschil zag.", score: 2, why: "Je werkt veilig en je bent open. Als er echt iets mis is, had je het beter meteen kunnen zeggen." },
      { text: "Je volgt de begeleider, want die heeft meer ervaring dan jij en draagt de verantwoordelijkheid.", score: 1, why: "Vertrouwen in ervaring is logisch, maar je ziet een afwijking en zegt niets." },
      { text: "Je meldt het bij de coördinator van het practicum.", score: 1, why: "Melden kan goed zijn, maar vraag eerst aan de begeleider zelf hoe het zit." },
    ] },
  { id: "h5", scale: "initiatief", text: "Jij hebt een beter idee voor de opzet van het groepsproject. De groep is al een week bezig met een ander plan. Wat doe je?",
    options: [
      { text: "Je legt je idee kort voor en vraagt of het de extra tijd waard is.", score: 3, why: "Je neemt initiatief en laat de groep meebeslissen over de gevolgen." },
      { text: "Je houdt je aan het plan en bewaart je idee voor de evaluatie, zodat de groep door kan.", score: 1, why: "Je denkt aan de groep, maar je houdt iets achter waar jullie nu iets aan hebben." },
      { text: "Je past alleen je eigen deel aan volgens jouw idee.", score: 0, why: "Je onderneemt iets, maar het verslag past niet meer bij elkaar en niemand weet het." },
      { text: "Je werkt jouw idee thuis helemaal uit, zodat de groep goed kan vergelijken.", score: 2, why: "Veel inzet en duidelijk voor de groep. Je steekt er wel veel tijd in zonder te weten of iemand het wil." },
    ] },
  { id: "h6", scale: "vertrouwen", text: "Een docent zegt voor de hele groep dat jouw presentatie slecht was opgebouwd. Jij vindt dat niet terecht. Wat doe je?",
    options: [
      { text: "Je vraagt wat er precies beter kon en denkt er later over na.", score: 3, why: "Je blijft rustig en haalt er iets bruikbaars uit, ook al ben je het niet eens." },
      { text: "Je bedankt de docent en past je volgende presentatie aan zoals de docent het wil.", score: 2, why: "Je staat open voor kritiek. Je weet alleen nog niet precies wat er beter moest." },
      { text: "Je legt meteen uit waarom je voor deze opbouw hebt gekozen.", score: 1, why: "Uitleg geven mag, maar op dit moment klinkt het snel als verdediging." },
      { text: "Je zegt niets en bespreekt na afloop met medestudenten of zij het ook oneerlijk vonden.", score: 1, why: "Steun zoeken is menselijk, maar je leert zo niet wat de docent bedoelde." },
    ] },
  { id: "h7", scale: "aanpassen", text: "Halverwege het blok krijgt jullie groep een nieuwe student die een heel andere manier van werken heeft. Het gaat trager. Wat doe je?",
    options: [
      { text: "Je stelt voor om samen nieuwe afspraken te maken over hoe jullie werken.", score: 3, why: "Je ziet dat de situatie is veranderd en zoekt iets wat voor iedereen werkt." },
      { text: "Je legt de nieuwe student goed uit hoe jullie het tot nu toe deden en helpt waar nodig.", score: 2, why: "Vriendelijk en duidelijk. De aanpassing komt alleen helemaal van één kant." },
      { text: "Je geeft de nieuwe student een eigen deel, zodat de rest op het oude tempo verder kan.", score: 1, why: "Praktisch, maar je zet iemand buiten de samenwerking." },
      { text: "Je wacht een paar weken af, want een nieuwe groep heeft tijd nodig.", score: 1, why: "Geduld is goed, maar je doet niets aan een probleem dat je nu al ziet." },
    ] },
  { id: "h8", scale: "leergierig", text: "Je haalt een 9 voor een toets. Bij de inzage zie je dat je twee vragen goed had gegokt. Wat doe je?",
    options: [
      { text: "Je zoekt uit hoe die twee vragen zitten.", score: 3, why: "Het cijfer is binnen, maar je wilt de stof ook echt begrijpen." },
      { text: "Je noteert de onderwerpen en bekijkt ze als ze in een volgend blok terugkomen.", score: 2, why: "Je weet wat je niet weet. De kans is wel groot dat het blijft liggen." },
      { text: "Je steekt de tijd liever in het vak waarvoor je een 5 haalde.", score: 2, why: "Een verstandige keuze voor je studie. Je laat alleen iets liggen wat weinig tijd kost." },
      { text: "Je bent tevreden, want een 9 laat zien dat je de stof goed genoeg beheerst.", score: 1, why: "Het cijfer zegt dat, maar jij weet dat het bij deze vragen geluk was." },
    ] },
  { id: "h9", scale: "extravert", text: "Een stille student in je werkgroep zegt nooit iets. De docent beoordeelt ook of iedereen meedoet. Wat doe je?",
    options: [
      { text: "Je vraagt de student in de pauze hoe de werkgroep bevalt.", score: 3, why: "Je legt contact zonder iemand voor de groep onder druk te zetten." },
      { text: "Je vraagt tijdens de bespreking wat de student ervan vindt.", score: 2, why: "Je betrekt de ander erbij. Voor iemand die verlegen is, kan dat ook lastig zijn." },
      { text: "Je zegt niets, want misschien voelt de student zich juist prettig als luisteraar.", score: 1, why: "Dat kan kloppen, maar je weet het niet en de beoordeling hangt ervan af." },
      { text: "Je stelt voor dat iedereen om de beurt iets zegt, zodat het voor de docent duidelijk is.", score: 2, why: "Iedereen krijgt ruimte. Je weet dan nog niet waarom de student stil is." },
    ] },
  { id: "h10", scale: "creatief", text: "Jouw manier van leren werkt al jaren goed. Een docent raadt een andere manier aan, maar het tentamen is over een week. Wat doe je?",
    options: [
      { text: "Je probeert de nieuwe manier bij één onderwerp en vergelijkt.", score: 3, why: "Je staat open voor iets nieuws en neemt vlak voor een tentamen weinig risico." },
      { text: "Je houdt je eigen manier en probeert de nieuwe in het volgende blok.", score: 2, why: "Verstandig en je staat er open voor. Je leert nu alleen nog niet of het beter werkt." },
      { text: "Je stapt helemaal over, want de docent weet hoe je dit vak het beste leert.", score: 1, why: "Je durft te veranderen, maar je neemt een groot risico op een slecht moment." },
      { text: "Je blijft bij je eigen manier, omdat die al jaren bewezen goed voor je werkt.", score: 1, why: "Begrijpelijk, maar je onderzoekt niet of het nog beter kan." },
    ] },
];
