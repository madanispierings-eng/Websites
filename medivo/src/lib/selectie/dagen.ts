import { hartDay } from "./dag-hart";

/** Practice education days for round 2: own lectures at vwo level, group work and a final test. */
export type SlideImage = { src: string; width: number; height: number; alt: string; credit: string; url: string };
export type Slide = {
  title: string;
  body: string[];
  bullets?: string[];
  flow?: string[];
  image?: SlideImage;
  table?: { head: string[]; rows: string[][] };
  chart?: { title: string; unit: string; x: string[]; series: { name: string; values: number[] }[] };
};
export type Lecture = { title: string; minutes: number; slides: Slide[] };
export type Task = { question: string; model: string };
export type TestQuestion = { q: string; options: string[]; right: number; explain: string; lecture: 1 | 2 | 3 };
export type EducationDay = { id: string; title: string; intro: string; lectures: Lecture[]; tasks: Task[]; test: { minutes: number; questions: TestQuestion[] } };

export const days: EducationDay[] = [
  {
    id: "bloeddruk",
    title: "Bloeddruk",
    intro: "Hoe het lichaam de bloeddruk regelt, wat er misgaat bij hoge bloeddruk en hoe je onderzoek naar een medicijn leest.",
    lectures: [
      {
        title: "Hoe het hart en de vaten druk maken",
        minutes: 10,
        slides: [
          { title: "Wat is bloeddruk?", body: ["Bloeddruk is de kracht waarmee het bloed tegen de wand van de slagaders duwt. Je meet twee waarden, in millimeter kwik (mmHg).", "De bovendruk (systolische druk) meet je als het hart samentrekt. De onderdruk (diastolische druk) meet je als het hart zich ontspant. Een bloeddruk van 120/80 betekent dus een bovendruk van 120 en een onderdruk van 80."] },
          { title: "Hartminuutvolume", body: ["Het hartminuutvolume is de hoeveelheid bloed die het hart per minuut rondpompt. Dat is het slagvolume (bloed per slag) keer de hartfrequentie (slagen per minuut).", "In rust is dat bijvoorbeeld 70 ml × 70 slagen = 4900 ml, dus ongeveer 5 liter per minuut. Bij zware inspanning kan het bij een ongetraind persoon oplopen tot 20 liter per minuut."] },
          { title: "Vaatweerstand", body: ["Bloed ondervindt weerstand in de vaten. De meeste weerstand zit in de arteriolen, de kleinste slagaders. In hun wand zitten spiercellen die het vat nauwer of wijder maken.", "De straal van een vat heeft een enorm effect. De weerstand hangt af van de straal tot de vierde macht. Wordt de straal twee keer zo klein, dan wordt de weerstand 2 × 2 × 2 × 2 = 16 keer zo groot."] },
          { title: "De kernformule", body: ["De gemiddelde bloeddruk is het hartminuutvolume keer de vaatweerstand. De druk stijgt dus als het hart meer pompt, of als de arteriolen nauwer worden."], table: { head: ["Verandering", "Hartminuutvolume", "Weerstand", "Bloeddruk"], rows: [["Hart klopt sneller", "hoger", "gelijk", "hoger"], ["Arteriolen worden nauwer", "gelijk", "hoger", "hoger"], ["Veel bloedverlies", "lager", "gelijk", "lager"], ["Arteriolen worden wijder", "gelijk", "lager", "lager"]] } },
          { title: "Snelle regeling: de baroreflex", body: ["In de halsslagader en de aortaboog zitten druksensoren: baroreceptoren. Zij sturen meer signalen naar de hersenstam als de wand verder wordt opgerekt, dus als de druk hoger is.", "Sta je snel op, dan zakt er bloed naar je benen en daalt de druk. De reflex herstelt dat binnen enkele seconden."], flow: ["Bloeddruk daalt", "Baroreceptoren geven minder signalen", "Sympathisch zenuwstelsel wordt actiever", "Hart klopt sneller en arteriolen vernauwen", "Bloeddruk stijgt weer"] },
        ],
      },
      {
        title: "De nieren en de lange termijn",
        minutes: 10,
        slides: [
          { title: "Waarom de nier beslist", body: ["De baroreflex werkt snel, maar past zich na dagen aan een nieuwe druk aan. Op de lange termijn bepaalt vooral de nier de bloeddruk, doordat die regelt hoeveel zout en water in het lichaam blijven.", "Houdt de nier meer zout vast, dan volgt water door osmose. Het bloedvolume stijgt, het hart krijgt meer bloed en pompt dus meer uit."] },
          { title: "Het RAAS", body: ["Bij een lage druk in de nier komt een kettingreactie op gang: het renine-angiotensine-aldosteronsysteem, kortweg RAAS."], flow: ["De nier meet een lage druk en maakt renine", "Renine zet angiotensinogeen om in angiotensine I", "Het enzym ACE maakt daar angiotensine II van", "Angiotensine II vernauwt de arteriolen en zet de bijnier aan tot aldosteron", "Aldosteron laat de nier zout en water vasthouden"] },
          { title: "Twee effecten tegelijk", body: ["Angiotensine II verhoogt de druk op twee manieren. De arteriolen worden meteen nauwer, dus de weerstand stijgt. Via aldosteron stijgt later ook het bloedvolume.", "Stijgt de bloeddruk weer, dan maakt de nier minder renine. Dit is negatieve terugkoppeling: het resultaat remt het begin van de keten."] },
          { title: "Hoge bloeddruk", body: ["We spreken in dit college van hypertensie bij een druk van 140/90 mmHg of hoger, op meerdere momenten gemeten. De meeste mensen merken er niets van.", "Bij ongeveer negen van de tien patiënten is er niet één duidelijke oorzaak. Aanleg, veel zout, overgewicht en weinig beweging spelen dan samen een rol. Dit heet primaire hypertensie. Bij de rest is er wel een oorzaak, zoals een vernauwde nierslagader. Dat heet secundaire hypertensie."] },
          { title: "Schade aan organen", body: ["Jarenlang hoge druk beschadigt de vaatwand en laat het hart te hard werken."], table: { head: ["Orgaan", "Wat er gebeurt", "Gevolg"], rows: [["Hart", "De linkerkamerwand wordt dikker en stijver", "Hartfalen"], ["Hersenen", "Een vat raakt verstopt of scheurt", "Beroerte"], ["Nieren", "De filters raken beschadigd", "Nierschade"], ["Ogen", "Kleine vaten in het netvlies lekken", "Slechter zien"]] } },
        ],
      },
      {
        title: "Medicijnen en bewijs",
        minutes: 10,
        slides: [
          { title: "Vier aangrijpingspunten", body: ["Bloeddrukverlagers grijpen aan op het volume, de weerstand of het hart. Welk middel past, hangt af van de patiënt."], table: { head: ["Groep", "Werking", "Let op"], rows: [["Diuretica (plaspillen)", "De nier scheidt meer zout en water uit", "Verstoring van zouten in het bloed"], ["ACE-remmers", "Minder angiotensine II", "Kriebelhoest, kalium kan stijgen"], ["Calciumantagonisten", "Spiercellen in de vaatwand ontspannen", "Dikke enkels"], ["Bètablokkers", "Het hart klopt langzamer en minder krachtig", "Vermoeidheid, trage hartslag"]] } },
          { title: "Hoe weet je of een middel werkt?", body: ["In een gerandomiseerd onderzoek bepaalt het lot wie het middel krijgt en wie een placebo. Zo lijken de groepen op elkaar en is een verschil toe te schrijven aan het middel.", "Bij dubbelblind onderzoek weten de deelnemer en de onderzoeker allebei niet wie wat krijgt. Dat voorkomt dat verwachtingen de uitkomst beïnvloeden."] },
          { title: "Een voorbeeldonderzoek", body: ["Bij 2000 mensen met hypertensie werd vijf jaar lang het aantal beroertes geteld. Duizend kregen middel X en duizend een placebo. De getallen zijn bedacht voor dit college."], table: { head: ["Groep", "Aantal mensen", "Beroertes", "Risico"], rows: [["Middel X", "1000", "30", "3%"], ["Placebo", "1000", "50", "5%"]] } },
          { title: "Relatief en absoluut", body: ["Het absolute verschil is 5% − 3% = 2 procentpunt. Het relatieve verschil is 2 : 5 = 40%. Allebei klopt, maar 40% klinkt veel groter.", "Het aantal mensen dat je moet behandelen om één beroerte te voorkomen heet het number needed to treat (NNT). Dat is 100 : absoluut verschil in procentpunten, dus 100 : 2 = 50."] },
          { title: "Het verloop in de tijd", body: ["De grafiek toont de gemiddelde bovendruk in beide groepen. De placebogroep daalt ook iets. Dat komt onder andere doordat mensen gezonder gaan leven als ze aan onderzoek meedoen, en doordat een hoge eerste meting bij herhaling vaak lager uitvalt."], chart: { title: "Gemiddelde bovendruk", unit: "mmHg", x: ["start", "1 mnd", "3 mnd", "6 mnd", "12 mnd"], series: [{ name: "Middel X", values: [158, 148, 142, 140, 139] }, { name: "Placebo", values: [158, 155, 153, 153, 152] }] } },
        ],
      },
    ],
    tasks: [
      { question: "Iemand verliest bij een ongeluk een liter bloed. Leg stap voor stap uit wat er in de eerste minuut gebeurt met de bloeddruk, de hartslag en de arteriolen.", model: "Door het bloedverlies stroomt er minder bloed naar het hart. Het slagvolume daalt, dus het hartminuutvolume en de bloeddruk dalen. De baroreceptoren geven minder signalen. Het sympathische zenuwstelsel wordt actiever: het hart klopt sneller en de arteriolen vernauwen. Daardoor stijgt de weerstand en herstelt de druk deels. De huid wordt bleek en koud, omdat daar minder bloed doorheen gaat." },
      { question: "Een patiënt heeft een vernauwde nierslagader. De bloeddruk is 175/100. Waarom maakt de nier toch renine?", model: "Achter de vernauwing is de druk laag. De nier meet alleen die lokale druk en reageert alsof de bloeddruk in het hele lichaam te laag is. Hij maakt renine, waardoor er meer angiotensine II en aldosteron komt. De druk in het lichaam stijgt nog verder. Dit is een vorm van secundaire hypertensie." },
      { question: "Een folder schrijft: ‘Middel X verlaagt het risico op een beroerte met 40%.’ Wat zou jij erbij zetten, en waarom?", model: "Het absolute risico: van 5% naar 3% in vijf jaar. Zonder dat getal weet de lezer niet hoe groot de kans vooraf was. Ook het NNT helpt: 50 mensen moeten vijf jaar slikken om één beroerte te voorkomen. Noem daarnaast de bijwerkingen, zodat iemand voor- en nadelen kan afwegen." },
      { question: "Voorspel met de kernformule wat een ACE-remmer doet met de weerstand en het bloedvolume.", model: "Er ontstaat minder angiotensine II. De arteriolen worden wijder, dus de weerstand daalt. De bijnier maakt ook minder aldosteron, waardoor de nier meer zout en water uitscheidt en het bloedvolume daalt. Een kleiner volume geeft een kleiner slagvolume. Beide effecten verlagen de bloeddruk." },
    ],
    test: {
      minutes: 30,
      questions: [
        { lecture: 1, q: "Iemand heeft een slagvolume van 80 ml en een hartfrequentie van 75 slagen per minuut. Hoe groot is het hartminuutvolume?", options: ["1,1 liter per minuut", "5,5 liter per minuut", "6,0 liter per minuut", "9,4 liter per minuut"], right: 2, explain: "80 ml × 75 = 6000 ml, dus 6,0 liter per minuut." },
        { lecture: 1, q: "Wanneer meet je de diastolische druk?", options: ["Als het hart zich ontspant", "Als de linkerkamer samentrekt", "Als het bloed de longen bereikt", "Als de arteriolen maximaal vernauwen"], right: 0, explain: "De diastolische druk is de onderdruk: de druk als het hart zich ontspant." },
        { lecture: 1, q: "De straal van een arteriole wordt drie keer zo klein. Hoeveel keer zo groot wordt de weerstand?", options: ["3 keer", "9 keer", "27 keer", "81 keer"], right: 3, explain: "De weerstand hangt af van de straal tot de vierde macht: 3 × 3 × 3 × 3 = 81." },
        { lecture: 1, q: "In welk deel van de bloedsomloop zit de meeste weerstand?", options: ["In de aorta", "In de arteriolen", "In de haarvaten van de longen", "In de grote aders van het been"], right: 1, explain: "De arteriolen kunnen met hun spierwand nauwer en wijder worden en geven de meeste weerstand." },
        { lecture: 1, q: "Bij een patiënt stijgt het hartminuutvolume met 20%, terwijl de weerstand met 20% daalt. Wat gebeurt er met de gemiddelde bloeddruk?", options: ["Die stijgt met 40%", "Die blijft precies gelijk", "Die daalt met ongeveer 4%", "Die daalt met ongeveer 20%"], right: 2, explain: "1,2 × 0,8 = 0,96. De druk wordt dus 96% van de beginwaarde, een daling van 4%." },
        { lecture: 1, q: "Je staat snel op en je bloeddruk daalt. Wat doen de baroreceptoren?", options: ["Ze geven minder signalen af", "Ze geven meer signalen af", "Ze maken renine aan", "Ze vernauwen zelf de halsslagader"], right: 0, explain: "De vaatwand wordt minder opgerekt, dus de receptoren geven minder signalen. Daardoor wordt het sympathische zenuwstelsel actiever." },
        { lecture: 1, q: "Een medicijn blokkeert het effect van het sympathische zenuwstelsel op hart en vaten. Welke klacht verwacht je vooral?", options: ["Duizelig worden bij opstaan", "Een rood gezicht bij kou", "Een te snelle hartslag in rust", "Hoge bloeddruk na het eten"], right: 0, explain: "Zonder het sympathische zenuwstelsel kan de baroreflex de daling bij opstaan niet herstellen. Er gaat dan even te weinig bloed naar de hersenen." },
        { lecture: 2, q: "Waarom bepaalt de nier de bloeddruk op de lange termijn?", options: ["De nier regelt hoeveel zout en water er blijft", "De nier bepaalt hoe vaak het hart per minuut slaat", "De nier breekt alle hormonen uit de bijnier af", "De nier pompt een deel van het bloed terug naar het hart"], right: 0, explain: "Via zout en water bepaalt de nier het bloedvolume, en daarmee het hartminuutvolume." },
        { lecture: 2, q: "Welk enzym maakt van angiotensine I angiotensine II?", options: ["Renine", "ACE", "Aldosteron", "Angiotensinogeen"], right: 1, explain: "ACE zet angiotensine I om in angiotensine II. Renine werkt een stap eerder." },
        { lecture: 2, q: "Wat is een direct gevolg van aldosteron?", options: ["De nier houdt meer zout vast", "De arteriolen worden veel wijder", "Het hart klopt een stuk langzamer", "De lever maakt minder eiwit"], right: 0, explain: "Aldosteron laat de nier zout vasthouden. Water volgt door osmose." },
        { lecture: 2, q: "Iemand eet een week lang heel veel zout. Wat gebeurt er met de productie van renine bij een gezonde nier?", options: ["Die daalt", "Die stijgt", "Die blijft gelijk", "Die stopt voorgoed"], right: 0, explain: "Meer zout geeft meer volume en een hogere druk. Door negatieve terugkoppeling maakt de nier minder renine." },
        { lecture: 2, q: "Een patiënt heeft een tumor in de bijnier die voortdurend aldosteron maakt. Wat verwacht je?", options: ["Hoge bloeddruk en weinig renine", "Hoge bloeddruk en veel renine", "Lage bloeddruk en veel renine", "Lage bloeddruk en weinig renine"], right: 0, explain: "Het volume en de druk stijgen door aldosteron. De nier meet die hoge druk en remt de aanmaak van renine." },
        { lecture: 2, q: "Bij welke patiënt is er sprake van secundaire hypertensie?", options: ["Een man met overgewicht en ouders met hypertensie", "Een vrouw met een vernauwde nierslagader", "Een man die veel zout eet en weinig beweegt", "Een vrouw bij wie na onderzoek geen oorzaak is gevonden"], right: 1, explain: "Bij secundaire hypertensie is er één aanwijsbare oorzaak, zoals een vernauwde nierslagader." },
        { lecture: 2, q: "Waarom wordt de wand van de linkerkamer dikker bij hypertensie?", options: ["De kamer pompt tegen een hogere druk in", "De kamer krijgt minder bloed uit de longen", "De kleppen van de linkerkamer raken ontstoken", "De hartspier slaat het extra zout en water op"], right: 0, explain: "De hartspier moet harder werken om bloed tegen de hoge druk in te pompen en wordt dikker, net als een getrainde spier." },
        { lecture: 3, q: "Een patiënt krijgt een droge kriebelhoest na het starten van een bloeddrukverlager. Welke groep is het meest waarschijnlijk?", options: ["Een diureticum", "Een ACE-remmer", "Een bètablokker", "Een calciumantagonist"], right: 1, explain: "Kriebelhoest is een bekende bijwerking van ACE-remmers." },
        { lecture: 3, q: "Een patiënt met hypertensie heeft in rust een hartslag van 48. Welk middel kies je liever niet?", options: ["Een diureticum", "Een ACE-remmer", "Een bètablokker", "Een calciumantagonist die op de vaten werkt"], right: 2, explain: "Een bètablokker maakt de hartslag nog trager." },
        { lecture: 3, q: "Waarom verdeelt men deelnemers door loting over twee groepen?", options: ["Zodat de groepen zo veel mogelijk op elkaar lijken", "Zodat elke deelnemer zeker het echte middel krijgt", "Zodat de onderzoeker weet wie de placebo gebruikt", "Zodat er minder deelnemers nodig zijn voor het onderzoek"], right: 0, explain: "Door loting zijn bekende en onbekende verschillen gelijk verdeeld. Een verschil in uitkomst komt dan door het middel." },
        { lecture: 3, q: "In een onderzoek krijgt 8% van de placebogroep en 6% van de behandelde groep een hartinfarct. Hoe groot is het NNT?", options: ["2", "25", "50", "75"], right: 2, explain: "Het absolute verschil is 2 procentpunt. 100 : 2 = 50." },
        { lecture: 3, q: "In hetzelfde onderzoek (8% en 6%): hoe groot is de relatieve risicodaling?", options: ["2%", "14%", "25%", "75%"], right: 2, explain: "Het verschil van 2 gedeeld door de beginkans van 8 is 0,25, dus 25%." },
        { lecture: 3, q: "In de grafiek van het college daalt de bovendruk in een jaar van 158 naar 139 met middel X, en van 158 naar 152 met placebo. Hoeveel daling is toe te schrijven aan het middel zelf?", options: ["6 mmHg", "13 mmHg", "19 mmHg", "25 mmHg"], right: 1, explain: "Middel X daalt 19 en placebo 6. Het verschil van 13 mmHg komt door het middel." },
      ],
    },
  },
  {
    id: "afweer",
    title: "Infectie en afweer",
    intro: "Hoe het afweersysteem een infectie herkent, hoe vaccinatie werkt en wat een testuitslag wel en niet zegt.",
    lectures: [
      {
        title: "De eerste verdediging",
        minutes: 10,
        slides: [
          { title: "Bacterie of virus?", body: ["Bacteriën zijn cellen met een eigen stofwisseling. Ze kunnen zichzelf delen. Een virus is geen cel. Het bestaat uit erfelijk materiaal met een eiwitmantel en kan zich alleen vermenigvuldigen in een gastheercel.", "Antibiotica grijpen aan op onderdelen van bacteriën, zoals de celwand. Virussen hebben die onderdelen niet, dus antibiotica werken niet tegen een virusinfectie."] },
          { title: "Barrières", body: ["De meeste ziekteverwekkers komen er nooit in. De huid is droog en gesloten. Trilharen en slijm voeren deeltjes uit de luchtwegen af. Maagzuur doodt veel bacteriën uit het eten.", "Een wond, een infuus of langdurig roken maakt zo'n barrière zwakker. Dan neemt de kans op infectie toe."] },
          { title: "Aangeboren afweer", body: ["Komt een bacterie toch binnen, dan reageert de aangeboren afweer binnen minuten tot uren. Die herkent algemene kenmerken die veel bacteriën delen en reageert elke keer hetzelfde."], table: { head: ["Cel", "Taak"], rows: [["Macrofaag", "Eet ziekteverwekkers op en slaat alarm met signaalstoffen"], ["Neutrofiel", "Komt in grote aantallen uit het bloed en ruimt bacteriën op"], ["Dendritische cel", "Brengt stukjes van de ziekteverwekker naar een lymfeklier"]] } },
          { title: "Ontsteking", body: ["Een ontsteking is geen infectie, maar de reactie van het lichaam. De vier klassieke tekenen komen door veranderingen in de vaten."], flow: ["Macrofagen geven signaalstoffen af", "Vaten worden wijder: roodheid en warmte", "De vaatwand wordt doorlaatbaar: vocht lekt en er ontstaat zwelling", "Zenuwuiteinden worden geprikkeld: pijn", "Neutrofielen verlaten het bloed en bereiken de bacteriën"] },
          { title: "Koorts", body: ["Signaalstoffen bereiken via het bloed de hersenen. Daar gaat de streefwaarde van de lichaamstemperatuur omhoog, bijvoorbeeld van 37 naar 39 graden.", "Je hebt het dan koud terwijl je 37 graden bent, omdat je onder de nieuwe streefwaarde zit. Je rilt en je huid wordt bleek tot 39 graden is bereikt. Zakt de streefwaarde weer, dan ga je zweten."] },
        ],
      },
      {
        title: "Geheugen en vaccinatie",
        minutes: 10,
        slides: [
          { title: "Specifieke afweer", body: ["De specifieke afweer komt later op gang, na ongeveer vijf tot zeven dagen, maar is heel gericht. Elke B-cel en T-cel heeft een receptor voor één bepaald antigeen: een herkenbaar stukje van een ziekteverwekker.", "In een lymfeklier vindt de dendritische cel de paar cellen die passen. Die gaan zich delen. Daarom kan een lymfeklier bij een infectie dik worden."] },
          { title: "Wie doet wat?", body: ["De twee soorten cellen vullen elkaar aan: antistoffen werken buiten cellen, cytotoxische T-cellen bestrijden wat zich binnen cellen verstopt."], table: { head: ["Cel", "Wat hij doet", "Vooral tegen"], rows: [["B-cel", "Wordt plasmacel en maakt antistoffen", "Ziekteverwekkers buiten cellen"], ["Cytotoxische T-cel", "Doodt geïnfecteerde lichaamscellen", "Virussen in cellen"], ["T-helpercel", "Activeert B-cellen, T-cellen en macrofagen", "Stuurt het geheel aan"]] } },
          { title: "Geheugen", body: ["Na de infectie sterven de meeste cellen, maar een deel blijft als geheugencel over. Komt dezelfde ziekteverwekker terug, dan is de reactie sneller en sterker. Vaak merk je er niets van.", "De grafiek laat de hoeveelheid antistoffen zien na het eerste en het tweede contact."], chart: { title: "Antistoffen na contact", unit: "relatieve hoeveelheid", x: ["dag 0", "dag 4", "dag 7", "dag 14", "dag 28"], series: [{ name: "Eerste contact", values: [0, 1, 8, 22, 12] }, { name: "Tweede contact", values: [6, 48, 88, 96, 80] }] } },
          { title: "Vaccinatie", body: ["Een vaccin bevat een antigeen, of de instructie om het te maken, zonder dat je de ziekte krijgt. Je lichaam maakt zelf antistoffen en geheugencellen. Dit heet actieve immunisatie.", "Bij passieve immunisatie krijg je kant-en-klare antistoffen, bijvoorbeeld na een beet van een dier met hondsdolheid. Dat werkt meteen, maar na weken tot maanden zijn de antistoffen afgebroken en is er geen geheugen."] },
          { title: "Groepsbescherming", body: ["Als genoeg mensen immuun zijn, vindt een ziekteverwekker te weinig nieuwe gastheren. Ook wie niet gevaccineerd kan worden, is dan beschermd.", "Hoeveel mensen immuun moeten zijn, hangt af van R0: het aantal mensen dat één zieke besmet als niemand immuun is. De drempel is 1 − 1/R0. Bij R0 = 4 is dat 1 − 0,25 = 75%. Bij mazelen is R0 veel hoger, waardoor de drempel rond 95% ligt."] },
        ],
      },
      {
        title: "Wat zegt een test?",
        minutes: 10,
        slides: [
          { title: "Vier uitkomsten", body: ["Een test kan goed of fout zijn, bij zieke en bij gezonde mensen. Dat geeft vier uitkomsten."], table: { head: ["", "Ziek", "Niet ziek"], rows: [["Test positief", "Terecht positief", "Fout-positief"], ["Test negatief", "Fout-negatief", "Terecht negatief"]] } },
          { title: "Sensitiviteit en specificiteit", body: ["Sensitiviteit is het deel van de zieke mensen dat een positieve test heeft. Specificiteit is het deel van de niet-zieke mensen dat een negatieve test heeft.", "Een test met een hoge sensitiviteit mist weinig zieken. Is die test negatief, dan kun je de ziekte vrij goed uitsluiten. Een test met een hoge specificiteit geeft weinig vals alarm."] },
          { title: "Voorbeeld", body: ["We testen 1000 mensen. Honderd van hen zijn ziek. De sensitiviteit is 90% en de specificiteit 80%."], table: { head: ["", "Ziek", "Niet ziek", "Totaal"], rows: [["Test positief", "90", "180", "270"], ["Test negatief", "10", "720", "730"], ["Totaal", "100", "900", "1000"]] } },
          { title: "Voorspellende waarde", body: ["De patiënt wil iets anders weten: ik ben positief, ben ik nu ziek? Dat is de positief voorspellende waarde. In het voorbeeld zijn 90 van de 270 positieve mensen echt ziek. Dat is 33%.", "Na een negatieve test is 720 van de 730, dus bijna 99%, echt niet ziek. Dat is de negatief voorspellende waarde."] },
          { title: "Hoe vaak komt de ziekte voor?", body: ["De voorspellende waarde hangt af van de prevalentie: hoe vaak de ziekte voorkomt in de groep die je test. Is de ziekte zeldzaam, dan zijn er veel gezonde mensen die vals alarm kunnen geven.", "De sensitiviteit en specificiteit veranderen daarbij niet. Daarom test een arts bij voorkeur mensen met klachten, en niet iedereen."] },
        ],
      },
    ],
    tasks: [
      { question: "Een kind heeft een ontstoken wond op de knie. Verklaar de roodheid, warmte, zwelling en pijn, en leg uit wat het lichaam eraan heeft.", model: "Macrofagen in de wond geven signaalstoffen af. De vaten worden wijder, waardoor er meer warm bloed komt: roodheid en warmte. De vaatwand wordt doorlaatbaar en vocht lekt naar het weefsel: zwelling. Zenuwuiteinden worden geprikkeld: pijn. Het voordeel is dat neutrofielen en eiwitten uit het bloed makkelijk bij de bacteriën komen. Door de pijn ontziet het kind de knie." },
      { question: "Een baby van twee maanden is nog niet gevaccineerd tegen mazelen. Op welke twee manieren kan de baby toch beschermd zijn?", model: "Door antistoffen van de moeder, die voor de geboorte via de placenta zijn meegegeven. Dit is passieve bescherming die in de eerste maanden verdwijnt. En door groepsbescherming: als bijna iedereen in de omgeving immuun is, komt het virus niet bij de baby." },
      { question: "Een ziekte heeft R0 = 5. In een stad is 70% van de mensen immuun. Is dat genoeg? Laat je berekening zien.", model: "De drempel is 1 − 1/5 = 0,80, dus 80%. Met 70% is dat niet genoeg. Eén zieke besmet dan gemiddeld 5 × 0,30 = 1,5 anderen. Dat is meer dan 1, dus de ziekte verspreidt zich verder." },
      { question: "Dezelfde test (sensitiviteit 90%, specificiteit 80%) wordt gebruikt in een groep waarin 1% ziek is. Bereken de positief voorspellende waarde bij 1000 mensen.", model: "Er zijn 10 zieken, van wie 9 positief testen. Er zijn 990 mensen niet ziek, van wie 20% fout-positief is: 198. In totaal zijn er 207 positieve tests. De positief voorspellende waarde is 9 : 207 = ruim 4%. Bijna alle positieve uitslagen zijn dan dus vals alarm." },
    ],
    test: {
      minutes: 30,
      questions: [
        { lecture: 1, q: "Waarom werkt een antibioticum niet tegen griep?", options: ["Een virus mist de onderdelen waarop het middel werkt", "Een virus breekt het middel af voordat het kan werken", "Het middel komt niet in de longen en de luchtwegen", "Het griepvirus is te klein om door het middel te worden geraakt"], right: 0, explain: "Antibiotica grijpen aan op bacteriële onderdelen, zoals de celwand. Een virus heeft die niet." },
        { lecture: 1, q: "Wat heeft een virus nodig om zich te vermenigvuldigen?", options: ["Een gastheercel", "Een celwand", "Zuurstof uit het bloed", "Een eigen stofwisseling"], right: 0, explain: "Een virus is geen cel en kan zich alleen in een gastheercel vermenigvuldigen." },
        { lecture: 1, q: "Welke cel brengt stukjes van een ziekteverwekker naar de lymfeklier?", options: ["De neutrofiel", "De plasmacel", "De dendritische cel", "De cytotoxische T-cel"], right: 2, explain: "De dendritische cel verbindt de aangeboren met de specifieke afweer." },
        { lecture: 1, q: "Waardoor ontstaat zwelling bij een ontsteking?", options: ["Vocht lekt door de vaatwand naar het weefsel", "Bacteriën vullen de ruimte tussen de cellen op", "Vaten vernauwen, zodat het bloed zich ophoopt", "Spiercellen in het weefsel nemen extra water op"], right: 0, explain: "De vaatwand wordt doorlaatbaar, waardoor vocht naar het weefsel lekt." },
        { lecture: 1, q: "Iemand met een griepinfectie rilt en heeft het koud, terwijl de temperatuur 37,8 graden is en nog stijgt. Hoe komt dat?", options: ["De streefwaarde is hoger dan de temperatuur", "De streefwaarde is lager dan de temperatuur", "De huid verliest te veel warmte door zweten", "De spieren krijgen te weinig zuurstof door de koorts"], right: 0, explain: "Het lichaam wil naar een hogere temperatuur en maakt warmte door te rillen." },
        { lecture: 1, q: "Welke situatie verzwakt een barrière van de afweer?", options: ["Een kind krijgt een vaccin", "Een patiënt heeft een infuus in de arm", "Een volwassene heeft een dikke lymfeklier", "Een student heeft geheugencellen tegen mazelen"], right: 1, explain: "Een infuus doorboort de huid, waardoor bacteriën makkelijker binnenkomen." },
        { lecture: 1, q: "Wat is een kenmerk van de aangeboren afweer?", options: ["Zij reageert elke keer op dezelfde manier", "Zij komt pas na ongeveer een week op gang", "Zij maakt antistoffen tegen één antigeen", "Zij wordt sterker na elk contact met dezelfde bacterie"], right: 0, explain: "De aangeboren afweer reageert snel en algemeen, en bouwt in dit model geen geheugen op." },
        { lecture: 2, q: "Welke cel maakt antistoffen?", options: ["De macrofaag", "De plasmacel", "De T-helpercel", "De dendritische cel"], right: 1, explain: "Een geactiveerde B-cel wordt plasmacel en maakt antistoffen." },
        { lecture: 2, q: "Een virus zit al in lichaamscellen. Welke cel ruimt die geïnfecteerde cellen op?", options: ["De plasmacel uit het beenmerg", "De neutrofiel", "De cytotoxische T-cel", "De geheugen-B-cel"], right: 2, explain: "Antistoffen komen niet in de cel. Cytotoxische T-cellen doden geïnfecteerde cellen." },
        { lecture: 2, q: "Bij een patiënt ontbreken de T-helpercellen. Wat verwacht je?", options: ["Zowel B-cellen als T-cellen werken slechter", "Alleen de aanmaak van antistoffen valt uit", "Alleen de barrières van huid en maag vallen uit", "De afweer werkt normaal, want B-cellen nemen het over"], right: 0, explain: "T-helpercellen activeren B-cellen, T-cellen en macrofagen. Zonder hen valt de aansturing weg." },
        { lecture: 2, q: "Wat verschilt het meest tussen het eerste en het tweede contact in de grafiek van het college?", options: ["Bij het tweede contact is de reactie sneller en hoger", "Bij het tweede contact is de reactie later en hoger", "Bij het tweede contact is de reactie sneller en lager", "Bij beide contacten is de piek even hoog, op een andere dag"], right: 0, explain: "Door geheugencellen stijgen de antistoffen sneller en tot een hogere waarde." },
        { lecture: 2, q: "Een reiziger is gebeten door een hond met hondsdolheid en krijgt meteen antistoffen. Wat is het nadeel daarvan?", options: ["Er ontstaat geen geheugen", "Het werkt pas na twee weken", "De reiziger krijgt de ziekte in lichte vorm", "Het afweersysteem stopt met eigen antistoffen"], right: 0, explain: "Dit is passieve immunisatie: het werkt direct, maar tijdelijk en zonder geheugen." },
        { lecture: 2, q: "Een ziekte heeft R0 = 3. Welk deel van de bevolking moet immuun zijn voor groepsbescherming?", options: ["Ongeveer 33%", "Ongeveer 50%", "Ongeveer 67%", "Ongeveer 75%"], right: 2, explain: "1 − 1/3 = 0,67, dus ongeveer 67%." },
        { lecture: 2, q: "Voor een ziekte ligt de drempel voor groepsbescherming op 90%. Hoe groot is R0?", options: ["0,9", "5", "9", "10"], right: 3, explain: "1 − 1/R0 = 0,9, dus 1/R0 = 0,1 en R0 = 10." },
        { lecture: 3, q: "Van 200 zieke mensen testen er 170 positief. Wat is de sensitiviteit?", options: ["15%", "70%", "85%", "95%"], right: 2, explain: "170 van de 200 zieken heeft een positieve test: 85%." },
        { lecture: 3, q: "Een test heeft een specificiteit van 95%. Je test 2000 mensen die niet ziek zijn. Hoeveel fout-positieve uitslagen verwacht je?", options: ["50", "95", "100", "1900"], right: 2, explain: "5% van 2000 is 100." },
        { lecture: 3, q: "Je wilt een gevaarlijke ziekte met één test zo goed mogelijk uitsluiten. Welke eigenschap is het belangrijkst?", options: ["Een hoge sensitiviteit", "Een hoge specificiteit", "Een lage prijs per test", "Een lage negatief voorspellende waarde"], right: 0, explain: "Een test met een hoge sensitiviteit mist weinig zieken. Een negatieve uitslag is dan geruststellend." },
        { lecture: 3, q: "Van 1000 mensen zijn er 200 ziek. De sensitiviteit is 80% en de specificiteit 90%. Hoeveel mensen testen positief?", options: ["160", "180", "240", "260"], right: 2, explain: "160 terecht positief (80% van 200) en 80 fout-positief (10% van 800): samen 240." },
        { lecture: 3, q: "Hoe groot is de positief voorspellende waarde in de vorige vraag (200 zieken op 1000, sensitiviteit 80%, specificiteit 90%)?", options: ["Ongeveer 50%", "Ongeveer 67%", "Ongeveer 80%", "Ongeveer 90%"], right: 1, explain: "160 van de 240 positieve mensen is echt ziek: 67%." },
        { lecture: 3, q: "Een ziekte wordt zeldzamer, maar de test blijft hetzelfde. Wat gebeurt er met de positief voorspellende waarde?", options: ["Die daalt", "Die stijgt", "Die blijft gelijk", "Die wordt gelijk aan de sensitiviteit"], right: 0, explain: "Er zijn minder zieken en meer gezonde mensen die vals alarm geven. Een positieve uitslag zegt dan minder." },
      ],
    },
  },
  hartDay,
];

export const getDay = (id: string) => days.find((d) => d.id === id);
