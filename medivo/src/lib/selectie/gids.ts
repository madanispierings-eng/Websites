import type { PartId } from "./types";

/** Guidance per part: what makes it hard, what goes wrong and how to train it. Our own advice, not NOA's. */
export const partTips: Record<PartId, { hard: string; traps: string[]; train: string; pace: string }> = {
  rekenvaardigheid: {
    hard: "De sommen zelf zijn basisschool- en onderbouwstof. Het lastige is dat je ze zonder rekenmachine en onder tijdsdruk maakt. Veel vwo'ers zijn het hoofdrekenen met breuken en decimalen kwijt.",
    traps: ["De komma staat één plaats verkeerd. Schat daarom altijd eerst de grootte.", "Je rekent vooruit terwijl het lege vakje vooraan staat.", "Je telt bij breuken de noemers bij elkaar op."],
    train: "Herhaal eerst de tafels tot 15 en de breuken 1/2 tot en met 1/9 als decimaal getal. Reken daarnaast in het dagelijks leven zo veel mogelijk uit je hoofd, bijvoorbeeld in de winkel.",
    pace: "Je hebt ongeveer 28 seconden per som. Duurt een som langer dan een minuut, kies dan het antwoord dat bij je schatting past, zet er een ster bij en ga door.",
  },
  componenten: {
    hard: "Je moet stukken in gedachten draaien. Bijna iedereen vindt dit in het begin traag gaan, en bijna iedereen wordt er met oefenen sneller in.",
    traps: ["Je zoekt één goed figuur en vergeet dat het er twee zijn.", "Je klapt een stuk om. Draaien mag, spiegelen niet.", "Je kijkt naar de buitenvorm. Die is vaak bij alle zes gelijk. De snijlijnen maken het verschil."],
    train: "Begin zonder tijd en benoem hardop welk stuk je zoekt. Lukt dat, probeer dan alleen nog weg te strepen: vier figuren uitsluiten gaat vaak sneller dan er twee bewijzen.",
    pace: "Je hebt ongeveer 32 seconden per vraag. Kijk eerst naar het meest opvallende stuk; daarmee vallen meestal twee of drie figuren meteen af.",
  },
  woordrelaties: {
    hard: "Je woordenschat bepaalt veel, en die bouw je niet in een week op. Wel kun je leren om de vier woorden in een vaste volgorde te vergelijken.",
    traps: ["Je kiest twee woorden over hetzelfde onderwerp, zoals ‘dokter’ en ‘ziek’. Dat is geen gelijke of tegengestelde betekenis.", "Je zoekt alleen naar gelijke woorden en mist een tegenstelling.", "Je kijkt naar de hoofdbetekenis, terwijl een woord ook een tweede betekenis heeft."],
    train: "Schrijf elk woord dat je niet kende op met een synoniem en een tegenstelling. Lees daarnaast dagelijks een langer artikel uit een kwaliteitskrant.",
    pace: "Je hebt ongeveer 15 seconden per vraag. Je weet het of je weet het niet: langer nadenken levert hier weinig op.",
  },
  cijferreeksen: {
    hard: "Je weet vooraf niet welk soort regel het is. Wie steeds dezelfde controles in dezelfde volgorde doet, verliest de minste tijd.",
    traps: ["Je vindt een regel die voor drie getallen klopt en controleert de rest niet.", "Je mist dat er twee reeksen door elkaar lopen.", "Je maakt een rekenfout in de verschillen en zoekt daarna een regel die niet bestaat."],
    train: "Leer deze volgorde: gelijke verschillen, verschillen die groeien, vermenigvuldigen, twee bewerkingen om en om, twee reeksen door elkaar, som van de vorige twee, kwadraten.",
    pace: "Je hebt ongeveer 36 seconden per reeks. Zie je na 45 seconden niets, sla de reeks dan over met een ster. Later zie je de regel soms ineens wel.",
  },
  controleren: {
    hard: "Het is niet moeilijk, maar de tijd is erg kort. Hier wint wie rustig en in een vast ritme werkt.",
    traps: ["Je gaat zo snel dat je verwisselde tekens mist.", "Je twijfelt en kijkt elke rij twee keer na.", "Je concentratie zakt halverwege, omdat het saai is."],
    train: "Oefen kort en vaak: elke dag twee rondes werken beter dan een halfuur achter elkaar. Lees de tekens in groepjes, zoals een telefoonnummer.",
    pace: "Je hebt ongeveer 3 seconden per rij. Bijna niemand krijgt alles af. Kijk dus naar je aantal goede antwoorden en niet naar hoeveel je hebt gemist.",
  },
  spiegelbeelden: {
    hard: "Een gedraaid figuur en een gespiegeld figuur lijken sterk op elkaar. Met een vaste looprichting hoef je niet het hele figuur te onthouden.",
    traps: ["Je draait het hele figuur in je hoofd. Eén herkenbaar stuk volgen is genoeg.", "Je kiest er één te veel, omdat de stand ongewoon is.", "Je stopt na het eerste gespiegelde figuur."],
    train: "Teken in het begin de route op kladpapier: lang stuk, dan links, dan rechts. Na een paar dagen doe je dit in je hoofd.",
    pace: "Je hebt ongeveer 30 seconden per vraag. Je weet dat er precies twee gespiegeld zijn. Heb je er twee, controleer de rest dan niet meer.",
  },
  woordanalogieen: {
    hard: "De woorden zijn meestal bekend. Het gaat om het precieze verband tussen het eerste paar.",
    traps: ["Je kiest een woord dat bij het onderwerp past, maar niet bij het verband.", "Je draait het verband om.", "Je zin is te algemeen: ‘hoort bij’ past op bijna elke optie."],
    train: "Maak bij elke oefenvraag de zin hardop. Let op veelvoorkomende verbanden: deel en geheel, tegenstelling, gereedschap en taak, sterker en zwakker, dier en jong, beroep en werkplek.",
    pace: "Je hebt ongeveer 20 seconden per vraag. Passen er twee opties, maak je zin dan één keer preciezer en kies.",
  },
  exclusie: {
    hard: "Er zijn altijd toevallige verschillen tussen de figuren. Je zoekt de ene regel die voor vier figuren geldt.",
    traps: ["Je bedenkt een regel over één figuur, zoals ‘dit is de enige met een zeshoek’. Zoek een regel die de andere vier verbindt.", "Je blijft hangen bij vorm, terwijl het om plaats of aantal gaat.", "Je vergeet te kijken naar spiegeling."],
    train: "Loop bij elke vraag dezelfde lijst af: aantal, grootte, vorm, binnen of buiten, plaats, zwart en wit, hoeken, draairichting, snijpunten, spiegeling.",
    pace: "Je hebt ongeveer 28 seconden per vraag. Zie je na 40 seconden geen regel, kies dan wat het meest opvalt en ga door.",
  },
};

export type PlanStep = { id: string; /** Last day of this step. */ until: string; when: string; title: string; text: string; todo: { id: string; text: string; href?: string }[] };

const base = "/selectie-geneeskunde-leiden";

/** From now to round 1 on 12 February and round 2 on 12 March 2027. */
export const plan: PlanStep[] = [
  {
    id: "p1", until: "2027-01-03", when: "Tot en met 3 januari", title: "Bepaal waar je staat",
    text: "Je kunt pas gericht oefenen als je weet wat je al kunt. Maak daarom eerst een toets, ook al ken je de vraagvormen nog niet.",
    todo: [
      { id: "p1a", text: "Doe de halve toets in de toetsmodus. Bewaar je score als beginpunt", href: `${base}/toetsmodus` },
      { id: "p1b", text: "Lees bij alle acht onderdelen de aanpak en maak één ronde op level 1", href: `${base}#capaciteitentest` },
      { id: "p1c", text: "Kies een vast moment op de dag om te oefenen en zet het in je agenda" },
      { id: "p1d", text: "Meld je aan in Studielink. Dat kan tot en met 15 januari" },
    ],
  },
  {
    id: "p2", until: "2027-01-31", when: "4 tot en met 31 januari", title: "Elke dag 200 vragen, level voor level",
    text: "Vier onderdelen per dag, met 50 vragen per onderdeel. De dag erna zijn de andere vier aan de beurt. Zo maak je in vier weken alle rondes van alle levels. Reken op ongeveer anderhalf tot twee uur per dag, met het lezen van de uitleg erbij.",
    todo: [
      { id: "p2a", text: "Oefen elke dag je vier onderdelen, ook in het weekend. Mis je een dag, haal hem dan dezelfde week in" },
      { id: "p2b", text: "Werk eerst nauwkeurig en dan snel. Ga pas een level omhoog als allebei lukt" },
      { id: "p2c", text: "Doe elke zondag een toets en kijk of je inloopt op de andere oefenaars", href: `${base}/toetsmodus` },
      { id: "p2d", text: "Maak elke dag één eigenschap van de studievaardighedentest. Dat kost tien minuten", href: `${base}/studievaardigheden` },
      { id: "p2e", text: "Lever je routeverklaring in, en bij route A ook je cijfers. Dat kan tot en met 31 januari" },
    ],
  },
  {
    id: "p3", until: "2027-02-12", when: "1 tot en met 12 februari", title: "Train op toetstempo",
    text: "Nu moet het onder druk lukken. Je maakt om de dag een hele toets in één keer, op een laptop en zonder telefoon in de buurt. Op de dagen ertussen werk je aan je zwakste onderdelen.",
    todo: [
      { id: "p3a", text: "Maak op 1, 3, 5, 7 en 9 februari een hele toets", href: `${base}/toetsmodus` },
      { id: "p3b", text: "Doe op de andere dagen 100 vragen voor je twee zwakste onderdelen, op je hoogste level" },
      { id: "p3c", text: "Vul de hele vragenlijst in en bekijk of je antwoorden bij elkaar passen", href: `${base}/studievaardigheden` },
      { id: "p3d", text: "Lees de mail van de universiteit over tijd, plaats en wat je mee moet nemen" },
      { id: "p3e", text: "Maak op 11 februari alleen een paar korte rondes om warm te blijven en slaap goed" },
    ],
  },
  {
    id: "w5", until: "2027-03-12", when: "13 februari tot en met 12 maart", title: "Bereid je voor op de onderwijsdag",
    text: "De uitslag van ronde 1 komt eind februari. Wacht daar niet op: snel nieuwe stof leren kun je nu al oefenen.",
    todo: [
      { id: "w5a", text: "Doe onderwijsdag 1 in één keer, met aantekeningen op papier", href: `${base}/onderwijsdag/bloeddruk` },
      { id: "w5b", text: "Kijk terug: welke vraag had je goed gehad met betere aantekeningen?" },
      { id: "w5c", text: "Doe een week later onderwijsdag 2 met je verbeterde aanpak", href: `${base}/onderwijsdag/afweer` },
      { id: "w5d", text: "Fris je kennis van biologie en scheikunde op. Dan kost nieuwe stof je minder moeite" },
    ],
  },
];

export type Tip = { title: string; text: string };

export const dayTips: Tip[] = [
  { title: "Vul altijd iets in", text: "In 2026 werd bij de instructie gezegd dat er geen punten af gaan voor foute antwoorden. Een gok kost dus niets. Vul in de laatste halve minuut van een onderdeel alles in wat nog leeg is." },
  { title: "Werk op volgorde", text: "De vragen lopen op van makkelijk naar moeilijk. De punten aan het begin zijn het goedkoopst. Neem daar de tijd om ze foutloos te maken." },
  { title: "Zet een ster en ga door", text: "Eerdere kandidaten vertellen dat je een vraag kunt markeren en binnen hetzelfde onderdeel kunt teruggaan. Bij ons werkt dat ook zo, dus je kunt er alvast aan wennen." },
  { title: "Sluit elk onderdeel af", text: "Ging een onderdeel slecht? De rest staat er los van. Haal een keer diep adem en begin opnieuw. De meeste kandidaten krijgen niet alles af." },
  { title: "Gebruik kladpapier", text: "Schrijf bij cijferreeksen de verschillen op en bij rekenen de tussenstappen. Dat gaat sneller dan alles onthouden." },
  { title: "Lees de uitleg op je scherm", text: "In 2026 viel tijdens de instructie de geluidsinstallatie uit. De uitleg stond ook op het scherm, en de commissie vond dat genoeg. Lees die tekst dus altijd zelf. Hoor je iets niet of hapert je laptop, zeg het dan meteen." },
  { title: "Ga vooraf naar het toilet", text: "Tijdens een onderdeel loopt de klok door. Eerdere kandidaten raden aan om vlak voor de test niet te veel te drinken." },
];

export const studyTips: Tip[] = [
  { title: "Weet wat er wordt gemeten", text: "Je krijgt stellingen over jezelf als student. Elke stelling hoort bij een van tien eigenschappen. Als je die herkent, begrijp je waarom een vraag wordt gesteld." },
  { title: "Let op omgekeerde stellingen", text: "‘Ik begin op tijd’ en ‘Ik begin pas op het laatst’ meten hetzelfde, maar andersom. Lees elke stelling helemaal, zeker als er ‘niet’, ‘weinig’ of ‘pas’ in staat." },
  { title: "Antwoord consequent", text: "Volgens Leiden leidt strategisch antwoorden tot tegenspraak, en tegenspraak tot een lagere score. Een beeld van jezelf dat klopt, houd je de hele lijst makkelijk vol." },
  { title: "Denk aan gedrag op je beste gewone dagen", text: "Veel kandidaten zijn te streng voor zichzelf. Denk niet aan die ene mislukte week, maar aan hoe je meestal studeert." },
  { title: "Wees duidelijk waar je zeker bent", text: "Overal ‘soms wel, soms niet’ geeft een vaag beeld en gemiddelde scores. Herken je jezelf echt in een stelling, kies dan ook een duidelijk antwoord." },
  { title: "Verander liever je gedrag dan je antwoord", text: "Scoor je laag op zelfdiscipline? Dan heb je nog weken om echt met een planning te werken. Daarna is het hoge antwoord gewoon waar." },
];

export const roundTwoTips: Tip[] = [
  { title: "Bekijk vooraf de titels", text: "Schrijf bij de start van elk college op wat je denkt dat de hoofdvraag is. Je luistert dan gerichter." },
  { title: "Noteer oorzaak en gevolg", text: "Schrijf niet alles mee. Noteer ketens met pijlen, getallen en uitzonderingen. Daar zijn makkelijk toetsvragen over te maken." },
  { title: "Zet een vraagteken in de kantlijn", text: "Begrijp je iets niet, markeer het en luister door. In de groep kun je het navragen." },
  { title: "Gebruik de groep", text: "Leg een onderwerp in je eigen woorden uit aan een ander. Waar je vastloopt, zit het gat in je kennis." },
  { title: "Toets jezelf in de pauze", text: "Leg je aantekeningen weg en schrijf de drie belangrijkste punten per college op. Ophalen uit je geheugen werkt beter dan nog een keer lezen." },
  { title: "Reken na en lees de vraag twee keer", text: "Bij een tentamen zitten fouten vaak in woorden als ‘niet’, ‘vooral’ en ‘het minst’. Bij rekenvragen zijn de foute opties vaak een tussenstap." },
];
