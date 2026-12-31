import type { PartId } from "./types";

/** Guidance per part: what makes it hard, what goes wrong and how to train it. Our own advice, not NOA's. */
export const partTips: Record<PartId, { traps: string[]; train: string; pace: string }> = {
  rekenvaardigheid: {
    traps: ["De komma staat één plaats verkeerd. Schat daarom altijd eerst de grootte.", "Je rekent vooruit terwijl het lege vakje vooraan staat.", "Je telt bij breuken de noemers bij elkaar op."],
    train: "Herhaal eerst de tafels tot 15 en de breuken 1/2 tot en met 1/9 als decimaal getal. Reken daarnaast in het dagelijks leven zo veel mogelijk uit je hoofd, bijvoorbeeld in de winkel.",
    pace: "Je hebt ongeveer 28 seconden per som. Duurt een som langer dan een minuut, kies dan het antwoord dat bij je schatting past, zet er een ster bij en ga door.",
  },
  componenten: {
    traps: ["Je zoekt één goed figuur en vergeet dat het er twee zijn.", "Je klapt een stuk om. Draaien mag, spiegelen niet.", "Je kijkt naar de buitenvorm. Die is vaak bij alle zes gelijk. De snijlijnen maken het verschil."],
    train: "Begin zonder tijd en benoem hardop welk stuk je zoekt. Lukt dat, probeer dan alleen nog weg te strepen: vier figuren uitsluiten gaat vaak sneller dan er twee bewijzen.",
    pace: "Je hebt ongeveer 32 seconden per vraag. Kijk eerst naar het meest opvallende stuk; daarmee vallen meestal twee of drie figuren meteen af.",
  },
  woordrelaties: {
    traps: ["Je kiest twee woorden over hetzelfde onderwerp, zoals ‘dokter’ en ‘ziek’. Dat is geen gelijke of tegengestelde betekenis.", "Je zoekt alleen naar gelijke woorden en mist een tegenstelling.", "Je kijkt naar de hoofdbetekenis, terwijl een woord ook een tweede betekenis heeft."],
    train: "Schrijf elk woord dat je niet kende op met een synoniem en een tegenstelling. Lees daarnaast dagelijks een langer artikel uit een kwaliteitskrant.",
    pace: "Je hebt ongeveer 15 seconden per vraag. Je weet het of je weet het niet: langer nadenken levert hier weinig op.",
  },
  cijferreeksen: {
    traps: ["Je vindt een regel die voor drie getallen klopt en controleert de rest niet.", "Je mist dat er twee reeksen door elkaar lopen.", "Je maakt een rekenfout in de verschillen en zoekt daarna een regel die niet bestaat."],
    train: "Leer deze volgorde: gelijke verschillen, verschillen die groeien, vermenigvuldigen, twee bewerkingen om en om, twee reeksen door elkaar, som van de vorige twee, kwadraten.",
    pace: "Je hebt ongeveer 36 seconden per reeks. Zie je na 45 seconden niets, sla de reeks dan over met een ster. Later zie je de regel soms ineens wel.",
  },
  controleren: {
    traps: ["Je gaat zo snel dat je verwisselde tekens mist.", "Je twijfelt en kijkt elke rij twee keer na.", "Je concentratie zakt halverwege, omdat het saai is."],
    train: "Oefen kort en vaak: elke dag twee rondes werken beter dan een halfuur achter elkaar. Lees de tekens in groepjes, zoals een telefoonnummer.",
    pace: "Je hebt ongeveer 3 seconden per rij. Bijna niemand krijgt alles af. Kijk dus naar je aantal goede antwoorden en niet naar hoeveel je hebt gemist.",
  },
  spiegelbeelden: {
    traps: ["Je draait het hele figuur in je hoofd. Eén herkenbaar stuk volgen is genoeg.", "Je kiest er één te veel, omdat de stand ongewoon is.", "Je stopt na het eerste gespiegelde figuur."],
    train: "Teken in het begin de route op kladpapier: lang stuk, dan links, dan rechts. Na een paar dagen doe je dit in je hoofd.",
    pace: "Je hebt ongeveer 30 seconden per vraag. Je weet dat er precies twee gespiegeld zijn. Heb je er twee, controleer de rest dan niet meer.",
  },
  woordanalogieen: {
    traps: ["Je kiest een woord dat bij het onderwerp past, maar niet bij het verband.", "Je draait het verband om.", "Je zin is te algemeen: ‘hoort bij’ past op bijna elke optie."],
    train: "Maak bij elke oefenvraag de zin hardop. Let op veelvoorkomende verbanden: deel en geheel, tegenstelling, gereedschap en taak, sterker en zwakker, dier en jong, beroep en werkplek.",
    pace: "Je hebt ongeveer 20 seconden per vraag. Passen er twee opties, maak je zin dan één keer preciezer en kies.",
  },
  exclusie: {
    traps: ["Je bedenkt een regel over één figuur, zoals ‘dit is de enige met een zeshoek’. Zoek een regel die de andere vier verbindt.", "Je blijft hangen bij vorm, terwijl het om plaats of aantal gaat.", "Je vergeet te kijken naar spiegeling."],
    train: "Loop bij elke vraag dezelfde lijst af: aantal, grootte, vorm, binnen of buiten, plaats, zwart en wit, hoeken, draairichting, snijpunten, spiegeling.",
    pace: "Je hebt ongeveer 28 seconden per vraag. Zie je na 40 seconden geen regel, kies dan wat het meest opvalt en ga door.",
  },
};

export type PlanStep = { title: string; text: string; link?: { href: string; label: string } };

const base = "/selectie-geneeskunde-leiden";

/** The approach in a sensible order; when and how much is up to the student. */
export const plan: PlanStep[] = [
  { title: "Kies één onderdeel en leer de theorie", text: "Je leest hoe de vragen werken, hoe je ze het beste aanpakt en welke trucjes er zijn. Pas als je de methode kent, heeft oefenen zin.", link: { href: `${base}#capaciteitentest`, label: "Kies een onderdeel" } },
  { title: "Begin op level 1 en werk omhoog", text: "De eerste levels zijn makkelijk. Zo leer je de methode foutloos gebruiken. Daarna word je per level sneller en worden de vragen moeilijker." },
  { title: "Doe hetzelfde met de andere onderdelen", text: "Alle acht komen op de test. Je zwakste onderdelen verdienen de meeste tijd, want daar win je het snelst punten." },
  { title: "Oefen ook de studievaardighedentest", text: "Lees eerst wat de tien schalen meten. Doe daarna de oefentest van 15 minuten en kijk waar je jezelf tegenspreekt.", link: { href: `${base}/studievaardigheden`, label: "Naar de oefentest" } },
  { title: "Test jezelf als je de onderdelen kent", text: "Maak dan pas een toets op tijd. Je ziet hoe je scoort tegenover andere oefenaars en aan welke onderdelen je nog moet werken.", link: { href: `${base}/toetsmodus`, label: "Naar de toetsmodus" } },
  { title: "Bereid je voor op de onderwijsdag", text: "Welke onderwerpen er komen, weet niemand. Hoe je snel leert van een college kun je wel oefenen, bijvoorbeeld met een korte lesvideo over iets wat je nog niet kent.", link: { href: `${base}#onderwijsdag`, label: "Zo leer je van een college" } },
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
  { title: "Weet wat er wordt gemeten", text: "Waarschijnlijk krijg je stellingen over jezelf als student. Elke stelling hoort bij een van tien eigenschappen. Als je die herkent, begrijp je waarom een vraag wordt gesteld." },
  { title: "Let op omgekeerde stellingen", text: "‘Ik begin op tijd’ en ‘Ik begin pas op het laatst’ meten hetzelfde, maar andersom. Lees elke stelling helemaal, zeker als er ‘niet’, ‘weinig’ of ‘pas’ in staat." },
  { title: "Antwoord consequent", text: "Volgens Leiden leidt strategisch antwoorden tot tegenspraak, en tegenspraak tot een lagere score. Een beeld van jezelf dat klopt, houd je de hele lijst makkelijk vol." },
  { title: "Denk aan gedrag op je beste gewone dagen", text: "Veel kandidaten zijn te streng voor zichzelf. Denk niet aan die ene mislukte week, maar aan hoe je meestal studeert." },
  { title: "Wees duidelijk waar je zeker bent", text: "Overal ‘niet eens, niet oneens’ geeft een vaag beeld en gemiddelde scores. Herken je jezelf echt in een stelling, kies dan ook een duidelijk antwoord." },
  { title: "Verander liever je gedrag dan je antwoord", text: "Scoor je laag op zelfdiscipline? Dan heb je nog weken om echt met een planning te werken. Daarna is het hoge antwoord gewoon waar." },
];

export const roundTwoTips: Tip[] = [
  { title: "Zet de leerdoelen om in vragen", text: "Lees voor de eindtoets elk leerdoel nog een keer en beantwoord het uit je hoofd. Lukt dat niet, dan weet je precies wat je nog moet nakijken." },
  { title: "Reken na en lees de vraag twee keer", text: "Bij een tentamen zitten fouten vaak in woorden als ‘niet’, ‘vooral’ en ‘het minst’. Bij rekenvragen zijn de foute opties vaak een tussenstap." },
];

/** How to take notes in a short lecture. Every claim about research is traceable to a source in `noteSources`. */
export const noteSteps: Tip[] = [
  { title: "Vooraf: achterhaal de leerdoelen", text: "Soms geeft de docent ze, vaak op een van de eerste dia’s. Neem ze dan over en let hier tijdens het college het meest op. Krijg je ze niet, bedenk ze dan zelf uit de titel en de eerste dia’s: ‘na dit college kan ik uitleggen hoe …’. Zet ze bovenaan je aantekeningen." },
  { title: "Tijdens: eerst luisteren, dan noteren", text: "Wacht tot de docent een gedachte heeft afgemaakt. Schrijf die daarna in een paar woorden van jezelf op. Kun je dat niet, dan heb je het nog niet begrepen: zet een vraagteken en luister door." },
  { title: "Noteer wat bij een leerdoel hoort", text: "Let vooral op vier dingen: oorzaak en gevolg met pijlen, getallen en grenswaarden, verschillen tussen twee dingen, en uitzonderingen. Voorbeelden en inleidende zinnen laat je weg. Een getal of definitie neem je wel precies over." },
  { title: "Elke pauze: vul aan", text: "Loop de leerdoelen langs en vul aan waar je nog niets hebt staan. Teken ook verbanden. Overschrijven in het net heeft weinig zin. Vergelijk ook met iemand naast je." },
  { title: "Daarna: leg alles weg", text: "Schrijf per college uit je hoofd op wat je nog weet. Kijk pas daarna in je aantekeningen en leer wat ontbrak. Alleen herlezen voelt goed, maar levert minder op." },
];

/** The group work after the lectures: finish and understand as many questions as possible in little time. */
export const groupTips: Tip[] = [
  { title: "Lees eerst alle vragen", text: "Zoek bij elke vraag het leerdoel. Zo zie je welke stof terugkomt en welke vragen het meeste werk zijn." },
  { title: "Verdeel de vragen snel", text: "Waarschijnlijk verdelen jullie de vragen. Spreek ook een tijd af waarop iedereen klaar is, zodat er tijd overblijft om de antwoorden te bespreken." },
  { title: "Of ga zelf aan de slag", text: "Haal je meer uit zelfstudie, werk de vragen dan zelf uit. De een leert het best door te overleggen, de ander door rustig alleen te werken. Je kunt ook wisselen: eerst zelf, en overleggen als je vastloopt." },
  { title: "Zorg dat je elk antwoord begrijpt", text: "Een antwoord van een ander overnemen is niet genoeg, want bij de eindtoets heb je je aantekeningen niet. Vraag waarom het klopt en zeg het daarna in je eigen woorden na." },
];

export const noteExample = {
  said: "‘De AV-knoop houdt de prikkel ongeveer 0,1 seconde vast, en dat is handig, want daardoor kunnen de boezems hun bloed nog in de kamers persen voordat de kamers gaan samentrekken.’",
  short: "AV-knoop: 0,1 s vertraging → boezems eerst leeg → kamers voller",
};

export const noteFindings: string[] = [
  "Studenten die een college letterlijk meetypten, onthielden direct erna het meest. Een dag later was dat voordeel weg als ze niets hadden nagekeken. Toen deden studenten met geordende aantekeningen het beter.",
  "Met de hand schrijven geeft gemiddeld een klein voordeel. In een grote herhaling van het bekendste onderzoek was er bij een toets direct erna geen duidelijk verschil. Kies dus wat voor jou werkt.",
  "Aantekeningen aanvullen in pauzes tijdens het college werkte beter dan één keer aanvullen na afloop.",
  "Jezelf overhoren werkt beter dan opnieuw lezen, ook als de toets nog dezelfde dag is.",
];

export const noteSources = [
  { label: "Bui e.a. (2013), meetypen of ordenen", url: "https://doi.org/10.1037/a0030367" },
  { label: "Flanigan e.a. (2024), typen of schrijven, 24 studies", url: "https://doi.org/10.1007/s10648-024-09914-w" },
  { label: "Urry e.a. (2021), herhaling van het onderzoek", url: "https://doi.org/10.1177/0956797620965541" },
  { label: "Luo e.a. (2016), aanvullen in pauzes", url: "https://doi.org/10.1007/s11251-016-9370-4" },
  { label: "Rowland (2014), overhoren of herlezen", url: "https://pubmed.ncbi.nlm.nih.gov/25150680/" },
];
