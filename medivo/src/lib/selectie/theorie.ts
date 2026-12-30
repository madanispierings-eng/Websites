import { drawStrokes } from "./figures";
import type { Figure, PartId } from "./types";

/** Theory per part: our own explanation of the question type, the techniques and the shortcuts. */
export type Block =
  | { t: "p"; text: string }
  | { t: "list"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] }
  /** A sum worked out line by line. */
  | { t: "sum"; prompt: string; lines: string[] }
  /** A number series with the step written between the numbers. */
  | { t: "row"; row: number[]; steps: string[]; next: number; text: string }
  | { t: "figs"; items: { fig: Figure; label: string; text: string }[] }
  /** A question of this level to try right away. */
  | { t: "try"; step: number; seed: number };

export type Section = { id: string; title: string; levels: number[]; blocks: Block[] };
export type Theory = { intro: string[]; sections: Section[]; tricks: { title: string; text: string }[] };

type P = [number, number];
const poly = (...ps: P[]) => ({ d: `M${ps.map((p) => p.join(" ")).join("L")}Z` });
const box: P[] = [[14, 14], [86, 14], [86, 86], [14, 86]];
const square = (...cut: P[]): Figure => ({ w: 100, h: 100, marks: [poly(...box), { d: `M${cut.map((p) => p.join(" ")).join("L")}` }] });

const ring = (x: number, y: number): { ps: P[]; close: boolean } => ({ close: true, ps: Array.from({ length: 12 }, (_, i): P => [x + 4 * Math.cos((i * Math.PI) / 6), y + 4 * Math.sin((i * Math.PI) / 6)]) });
// Starts at the ring, goes up, turns right and turns right again.
const route = [ring(-22, 36), { ps: [[-22, 32], [-22, -28], [20, -28], [20, 0]] as P[] }];
const pointer = [{ ps: [[-15, -20], [15, -20], [15, 20], [-15, 20]] as P[], close: true }, { ps: [[15, -8], [38, 0], [15, 8]] as P[] }, { ps: [[-8, 11], [6, 11]] as P[] }];
const onLine = [{ ps: [[-38, 10], [38, 10]] as P[] }, { ps: [[-30, 10], [-20, -12], [-10, 10]] as P[] }, { ps: [[10, 10], [10, -10], [26, -10], [26, 10]] as P[] }];
const turn = (d: number) => (d * Math.PI) / 180;

export const theory: Record<PartId, Theory> = {
  rekenvaardigheid: {
    intro: [
      "Je ziet een som waarin één getal ontbreekt en kiest uit vijf antwoorden. De stof ken je van de basisschool en de onderbouw. Een rekenmachine heb je niet, dus het gaat erom hoe handig je rekent.",
      "Snelle rekenaars rekenen niet harder, maar maken de som eerst makkelijker. Hieronder leer je hoe je dat per soort som doet.",
    ],
    sections: [
      { id: "terugrekenen", title: "De open plek: reken terug", levels: [1], blocks: [
        { t: "p", text: "Staat de open plek niet achteraan, doe dan de omgekeerde bewerking. Plus wordt min en keer wordt gedeeld door. Let op bij aftrekken en delen: daar maakt het uit of het eerste of het tweede getal ontbreekt." },
        { t: "table", head: ["De som", "Wat je doet", "Voorbeeld"], rows: [
          ["47 + … = 83", "uitkomst min het getal", "83 − 47 = 36"],
          ["… − 38 = 67", "uitkomst plus het getal", "67 + 38 = 105"],
          ["92 − … = 57", "eerste getal min de uitkomst", "92 − 57 = 35"],
          ["8 × … = 104", "uitkomst gedeeld door het getal", "104 : 8 = 13"],
          ["… : 6 = 14", "uitkomst keer het getal", "14 × 6 = 84"],
        ] },
        { t: "p", text: "Aftrekken gaat vaak sneller door aan te vullen. Je loopt dan van het kleine naar het grote getal, met een tussenstop op een rond getal." },
        { t: "sum", prompt: "47 + … = 83", lines: ["Van 47 naar 50 is 3.", "Van 50 naar 83 is 33.", "Samen 3 + 33 = 36."] },
        { t: "sum", prompt: "… − 38 = 67", lines: ["Tel eerst 40 op in plaats van 38: 67 + 40 = 107.", "Je hebt 2 te veel geteld: 107 − 2 = 105."] },
        { t: "try", step: 1, seed: 11 },
      ] },
      { id: "vermenigvuldigen", title: "Vermenigvuldigen en delen", levels: [2, 3], blocks: [
        { t: "p", text: "Splits een getal in een rond deel en een restje. Vaak is naar boven afronden en er daarna iets aftrekken het snelst. Bij delen haal je er eerst tien keer het getal uit." },
        { t: "sum", prompt: "7 × 18", lines: ["Reken met 20: 7 × 20 = 140.", "Je hebt 7 × 2 = 14 te veel.", "140 − 14 = 126."] },
        { t: "sum", prompt: "168 : 12", lines: ["Tien keer 12 is 120. Er blijft 48 over.", "48 : 12 = 4.", "10 + 4 = 14."] },
        { t: "p", text: "Voor een paar getallen bestaan er kortere wegen. Die komen vaak voor, dus leer ze uit je hoofd." },
        { t: "table", head: ["Keer", "Korte weg", "Voorbeeld"], rows: [
          ["5", "keer 10, dan de helft", "5 × 46 = 460 : 2 = 230"],
          ["25", "keer 100, dan delen door 4", "25 × 28 = 2800 : 4 = 700"],
          ["125", "keer 1000, dan delen door 8", "125 × 24 = 24000 : 8 = 3000"],
          ["9", "keer 10, min één keer", "9 × 17 = 170 − 17 = 153"],
          ["15", "keer 10, plus de helft daarvan", "15 × 18 = 180 + 90 = 270"],
          ["35 of 45", "verdubbel dit getal, halveer het andere", "35 × 16 = 70 × 8 = 560"],
        ] },
        { t: "try", step: 3, seed: 5 },
      ] },
      { id: "komma-plus", title: "Kommagetallen optellen en aftrekken", levels: [4], blocks: [
        { t: "p", text: "Geef beide getallen evenveel cijfers achter de komma. Vul aan met nullen. Daarna kun je de komma even vergeten en met gewone getallen rekenen." },
        { t: "sum", prompt: "3,4 + 0,57", lines: ["Schrijf 3,4 als 3,40.", "340 + 57 = 397.", "Zet de komma terug: 3,97."] },
        { t: "sum", prompt: "0,6 − 0,04", lines: ["Schrijf 0,6 als 0,60.", "60 − 4 = 56.", "Zet de komma terug: 0,56."] },
        { t: "p", text: "De bekendste fout is hier het antwoord 0,2. Dan heb je tienden en honderdsten door elkaar gehaald. Dat antwoord staat er meestal gewoon tussen." },
        { t: "try", step: 4, seed: 5 },
      ] },
      { id: "komma-keer", title: "Kommagetallen vermenigvuldigen en delen", levels: [5, 9], blocks: [
        { t: "p", text: "Bij vermenigvuldigen laat je de komma's weg. Tel daarna hoeveel cijfers er in de som achter een komma staan. Zo veel cijfers komen er in het antwoord ook achter de komma." },
        { t: "sum", prompt: "0,4 × 0,23", lines: ["4 × 23 = 92.", "Er staan één en twee cijfers achter de komma, samen drie.", "Het antwoord is 0,092."] },
        { t: "p", text: "Bij delen schuif je de komma in beide getallen evenveel plaatsen op, tot het tweede getal heel is. De uitkomst verandert daar niet door." },
        { t: "sum", prompt: "1,12 : 0,08", lines: ["Doe beide getallen keer 100: 112 : 8.", "112 : 8 = 14."] },
        { t: "p", text: "Met een open plek combineer je dit met terugrekenen. Reken eerst zonder komma's en zet de komma daarna met een schatting op zijn plaats." },
        { t: "sum", prompt: "0,24 × … = 0,168", lines: ["Zonder komma's: 168 : 24 = 7.", "0,168 is iets kleiner dan 0,24, dus het getal ligt net onder de 1.", "Het antwoord is 0,7."] },
        { t: "sum", prompt: "… : 0,6 = 2,3", lines: ["Reken terug: 2,3 × 0,6.", "23 × 6 = 138, met twee cijfers achter de komma.", "Het antwoord is 1,38."] },
        { t: "try", step: 5, seed: 10 },
      ] },
      { id: "breuken-plus", title: "Breuken optellen en aftrekken", levels: [6, 7], blocks: [
        { t: "p", text: "Je mag breuken pas optellen als de noemers gelijk zijn. De noemer is het onderste getal. Zoek het kleinste getal waar beide noemers in passen, en doe de teller evenveel keer." },
        { t: "sum", prompt: "1/3 + 1/4", lines: ["In 12 passen 3 en 4 allebei.", "1/3 = 4/12 en 1/4 = 3/12.", "Samen 7/12."] },
        { t: "p", text: "Zie je zo'n getal niet meteen, vermenigvuldig dan kruislings. Dat werkt altijd. Je hoeft alleen aan het eind soms te vereenvoudigen." },
        { t: "sum", prompt: "2/5 + 1/2", lines: ["Teller: 2 × 2 + 1 × 5 = 9.", "Noemer: 5 × 2 = 10.", "Het antwoord is 9/10."] },
        { t: "sum", prompt: "… + 1/4 = 5/6", lines: ["Reken terug: 5/6 − 1/4.", "In twaalfden: 10/12 − 3/12.", "Het antwoord is 7/12."] },
        { t: "try", step: 6, seed: 4 },
      ] },
      { id: "breuken-keer", title: "Breuken vermenigvuldigen en delen", levels: [8], blocks: [
        { t: "p", text: "Vermenigvuldigen is makkelijker dan optellen: boven keer boven en onder keer onder. Streep vooraf weg wat boven en onder deelbaar is, dan blijven de getallen klein." },
        { t: "sum", prompt: "3/4 × 2/9", lines: ["De 3 en de 9 zijn deelbaar door 3: dat wordt 1 en 3.", "De 2 en de 4 zijn deelbaar door 2: dat wordt 1 en 2.", "Er blijft over: 1/2 × 1/3 = 1/6."] },
        { t: "p", text: "Delen door een breuk is vermenigvuldigen met het omgekeerde. Je draait alleen de tweede breuk om." },
        { t: "sum", prompt: "3/8 : 2/5", lines: ["Draai de tweede breuk om: 3/8 × 5/2.", "Boven 3 × 5 = 15, onder 8 × 2 = 16.", "Het antwoord is 15/16."] },
        { t: "try", step: 8, seed: 6 },
      ] },
      { id: "volgorde", title: "De volgorde van bewerkingen", levels: [10], blocks: [
        { t: "p", text: "Vermenigvuldigen en delen gaan voor optellen en aftrekken, ook als ze achteraan staan. Reken dat deel eerst uit en los daarna de open plek op." },
        { t: "sum", prompt: "… + 6 × 7 = 95", lines: ["Eerst 6 × 7 = 42.", "Dan 95 − 42 = 53."] },
        { t: "p", text: "In level 10 staan alle soorten door elkaar. Kijk dus eerst welke soort som je voor je hebt en kies dan je methode. Ken ook deze breuken uit je hoofd, want ze komen overal in terug." },
        { t: "table", head: ["Breuk", "Als kommagetal"], rows: [
          ["1/2", "0,5"], ["1/3", "ongeveer 0,333"], ["1/4", "0,25"], ["1/5", "0,2"], ["1/6", "ongeveer 0,167"], ["1/7", "ongeveer 0,143"], ["1/8", "0,125"], ["1/9", "ongeveer 0,111"],
        ] },
      ] },
    ],
    tricks: [
      { title: "Schat eerst", text: "Rond de getallen af en reken snel uit hoe groot het antwoord ongeveer is. Vaak kun je dan al twee of drie antwoorden wegstrepen." },
      { title: "Kijk naar het laatste cijfer", text: "47 × 8 eindigt op een 6, want 7 × 8 = 56. Eindigt maar één antwoord op een 6, dan ben je klaar. Controleer wel of de grootte klopt." },
      { title: "Vul de antwoorden in", text: "Bij een open plek kun je een antwoord invullen en kijken of de som klopt. Begin met het middelste getal. Je weet daarna of je hoger of lager moet zitten." },
      { title: "Denk na over groter of kleiner", text: "Vermenigvuldigen met een getal onder de 1 maakt kleiner. Delen door een getal onder de 1 maakt groter. Zo vang je de meeste kommafouten." },
    ],
  },

  componenten: {
    intro: [
      "Links zie je losse stukken, als een puzzel die uit elkaar is gehaald. Rechts staan zes figuren met lijnen erin. In precies twee daarvan zitten dezelfde stukken. De stukken en de figuren zijn gedraaid.",
      "Aan de buitenkant heb je weinig, want die is vaak bij alle zes gelijk. Kijk dus naar de stukken binnen de figuur.",
    ],
    sections: [
      { id: "hoeken-tellen", title: "Tel de hoeken van elk stuk", levels: [1, 2], blocks: [
        { t: "p", text: "Je hoeft een stuk niet meteen in gedachten te draaien. Tel eerst hoeveel hoeken het heeft. Dat aantal verandert niet door draaien en je ziet het snel. Een driehoek blijft altijd een driehoek." },
        { t: "p", text: "Waar een snijlijn begint en eindigt, bepaalt welke stukken er ontstaan. Bij een vierkant zijn er vier mogelijkheden." },
        { t: "figs", items: [
          { fig: square([14, 14], [86, 86]), label: "Vierkant met een lijn van hoek naar hoek", text: "Van hoek naar hoek: twee driehoeken." },
          { fig: square([14, 14], [60, 86]), label: "Vierkant met een lijn van een hoek naar een zijde", text: "Van hoek naar zijde: een driehoek en een vierhoek." },
          { fig: square([36, 14], [62, 86]), label: "Vierkant met een lijn tussen twee zijden tegenover elkaar", text: "Naar de zijde ertegenover: twee vierhoeken." },
          { fig: square([50, 14], [86, 50]), label: "Vierkant met een lijn die een hoek afsnijdt", text: "Naar de zijde ernaast: een driehoek en een vijfhoek." },
        ] },
        { t: "p", text: "Zie je bij de losse stukken twee driehoeken, dan kan een vierkant met een lijn tussen twee zijden dus nooit goed zijn. Zo valt een figuur af zonder dat je iets hoeft te draaien." },
        { t: "try", step: 1, seed: 7 },
      ] },
      { id: "opvallend-stuk", title: "Begin bij het opvallendste stuk", levels: [3, 4, 6], blocks: [
        { t: "p", text: "Met drie stukken wordt vergelijken lastiger. Kies daarom één stuk dat je goed kunt herkennen: het grootste, het smalste of het stuk met de meeste hoeken. Zoek alleen dat stuk in alle zes de figuren." },
        { t: "list", items: ["Zit het er niet in, dan valt de figuur af.", "Zit het er wel in, dan zoek je in die figuur ook het tweede stuk.", "Klopt dat ook, dan klopt het derde stuk bijna altijd vanzelf."] },
        { t: "p", text: "Gelijke hoeken zijn nog geen gelijk stuk. Let daarna op de verhouding tussen de zijden: is de driehoek lang en smal, of juist breed? Let ook op waar de snijlijn de rand raakt: in een hoek, halverwege of dicht bij een hoek." },
        { t: "try", step: 3, seed: 2 },
      ] },
      { id: "vorm-in-vorm", title: "Een vorm binnen een vorm", levels: [5], blocks: [
        { t: "p", text: "Soms ligt er een kleine vorm midden in de grote. Die kleine vorm is je beste houvast. Tel de hoeken en schat hoe groot hij is ten opzichte van het geheel. Vaak houd je dan nog maar twee of drie figuren over." },
        { t: "p", text: "Kijk daarna naar de rand eromheen. Die is op een paar plekken doorgesneden. Vergelijk hoe lang de stukken van de rand zijn: zijn ze ongeveer even groot, of is er één veel langer?" },
        { t: "try", step: 5, seed: 3 },
      ] },
      { id: "vier-stukken", title: "Vier stukken: streep weg", levels: [7, 8, 9, 10], blocks: [
        { t: "p", text: "Bij vier stukken kost het te veel tijd om elke figuur helemaal na te lopen. Zoek dus niet wat goed is, maar wat fout is. Eén stuk dat niet klopt, is genoeg om een figuur weg te strepen. Heb je er vier weggestreept, dan zijn de andere twee goed." },
        { t: "list", items: ["Vergelijk eerst het grootste stuk.", "Vergelijk daarna het kleinste stuk.", "Tel hoeveel driehoeken er zijn.", "Blijven er drie over, vergelijk die dan met elkaar en zoek het verschil."] },
        { t: "p", text: "Op de hoogste levels zijn de verschillen klein. Vergelijk dan de lengte van één zijde met een zijde ernaast. Dat gaat nauwkeuriger dan een heel stuk in je hoofd draaien." },
        { t: "try", step: 7, seed: 4 },
      ] },
    ],
    tricks: [
      { title: "Vergelijk de figuren onderling", text: "Twee figuren hebben precies dezelfde stukken. Vind je twee figuren met dezelfde verdeling, dan is de kans groot dat je klaar bent. Controleer nog één stuk met het voorbeeld." },
      { title: "Schets op kladpapier", text: "Teken het opvallendste stuk na en draai je papier. Dat is sneller en zekerder dan alles in je hoofd draaien, zeker in het begin." },
      { title: "Zeg wat je zoekt", text: "Noem het stuk in gewone woorden, zoals ‘smalle driehoek met een schuine punt’. Je zoekt dan gerichter dan met een vaag beeld." },
      { title: "Je weet hoeveel er goed zijn", text: "Het zijn er altijd twee. Heb je er één zeker en twijfel je tussen twee andere, vergelijk die dan met de figuur die je al hebt." },
    ],
  },

  woordrelaties: {
    intro: [
      "Je krijgt vier woorden. Twee daarvan betekenen ongeveer hetzelfde, of juist het tegenovergestelde. Je kiest die twee woorden. Je hoeft niet te zeggen welke van de twee soorten het is.",
      "De eerste woorden ken je vrijwel zeker. Later komen er moeilijke woorden bij. Woordenschat helpt dan, maar met een goede methode kom je ook verder als je een woord niet kent.",
    ],
    sections: [
      { id: "twee-soorten", title: "Zoek hetzelfde of het tegenovergestelde", levels: [1, 2], blocks: [
        { t: "p", text: "Twee woorden vormen een paar als je ze in een zin voor elkaar kunt wisselen, of als de zin er precies door omdraait. Andere verbanden tellen niet mee." },
        { t: "table", head: ["Paar", "Telt het?", "Waarom"], rows: [
          ["rommelig en slordig", "ja", "ongeveer dezelfde betekenis"],
          ["stijgen en dalen", "ja", "het tegenovergestelde"],
          ["regen en paraplu", "nee", "horen bij hetzelfde onderwerp"],
          ["roos en tulp", "nee", "twee soorten van hetzelfde"],
          ["ziek en dokter", "nee", "het een volgt uit het ander"],
        ] },
        { t: "p", text: "Test een paar met een korte zin. ‘Het was rommelig, dus slordig’ klopt. ‘Het is niet stijgen maar dalen’ klopt ook. Bij regen en paraplu lukt geen van beide." },
        { t: "try", step: 1, seed: 3 },
      ] },
      { id: "volgorde", title: "Vergelijk in een vaste volgorde", levels: [3, 4], blocks: [
        { t: "p", text: "Met vier woorden kun je zes paren maken. Wie kriskras kijkt, slaat er makkelijk één over. Lees eerst alle vier de woorden. Meestal springt het paar er dan al uit." },
        { t: "p", text: "Zie je niets, loop dan alle paren na: het eerste woord met de andere drie, het tweede met de laatste twee, en tot slot het derde met het vierde. Vraag je bij elk paar twee dingen af: is dit hetzelfde, en is dit het omgekeerde? Die tweede vraag wordt het vaakst vergeten." },
        { t: "p", text: "Let ook op de woordsoort. Een paar bestaat bijna altijd uit twee woorden van dezelfde soort, dus twee werkwoorden of twee bijvoeglijke naamwoorden." },
        { t: "try", step: 3, seed: 9 },
      ] },
      { id: "onbekend", title: "Een woord dat je niet kent", levels: [5, 6], blocks: [
        { t: "p", text: "Ken je één woord niet, kijk dan eerst naar de andere drie. Zit daar een paar tussen, dan ben je klaar en heb je het onbekende woord niet nodig. Zit er geen paar tussen, dan hoort het onbekende woord er zeker bij. Je kiest dan nog uit drie woorden in plaats van zes paren." },
        { t: "sum", prompt: "obsoleet, dankbaar, verouderd, vierkant", lines: ["Stel dat je ‘obsoleet’ niet kent.", "Dankbaar, verouderd en vierkant vormen geen paar.", "Obsoleet hoort er dus bij. De beste keuze is verouderd: obsoleet betekent verouderd."] },
        { t: "p", text: "Bedenk daarna waar je het woord eerder hebt gezien. Soms helpt een ander woord uit dezelfde familie, zoals ‘manifest’ bij ‘zich manifesteren’, of een woord uit het Engels of Frans." },
        { t: "try", step: 5, seed: 6 },
      ] },
      { id: "woorddelen", title: "Woorddelen herkennen", levels: [7, 8, 9, 10], blocks: [
        { t: "p", text: "Veel moeilijke woorden zijn opgebouwd uit Latijnse of Griekse delen. Als je die kent, kun je de betekenis van een nieuw woord vaak raden. Verschillen twee woorden alleen in hun begin, dan is de kans groot dat ze elkaars tegenovergestelde zijn." },
        { t: "table", head: ["Woorddeel", "Betekenis", "Voorbeeld"], rows: [
          ["in-, im-, on-, a-", "niet, zonder", "immobiel, atypisch"],
          ["homo- en hetero-", "gelijk en verschillend", "homogeen, heterogeen"],
          ["hyper- en hypo-", "te veel en te weinig", "hyperactief, hypothermie"],
          ["pre- en post-", "voor en na", "prenataal, postnataal"],
          ["intra- en extra-", "binnen en buiten", "intraveneus, extravert"],
          ["macro- en micro-", "groot en klein", "macroscopisch, microscopisch"],
          ["mono- en poly-", "één en veel", "monotoon, polygoon"],
          ["bene- en male-", "goed en slecht", "benefiet, malafide"],
          ["pro- en contra-", "voor en tegen", "progressief, contraproductief"],
          ["syn-, co-, con-", "samen", "synchroon, coöperatie"],
        ] },
        { t: "p", text: "Deze woorden kom je in kranten en studieteksten vaak tegen. Dek de betekenissen af en test jezelf." },
        { t: "table", head: ["Woord", "Betekenis"], rows: [
          ["arbitrair", "willekeurig"], ["mitigeren", "verzachten"], ["coherent", "samenhangend"], ["ostentatief", "opzichtig"], ["eloquent", "welbespraakt"], ["plausibel", "aannemelijk"],
          ["frugaal", "sober"], ["precair", "hachelijk"], ["inherent", "er vanzelf bij horend"], ["redundant", "overbodig"], ["latent", "aanwezig maar niet zichtbaar"], ["summier", "beknopt"],
          ["lucide", "helder"], ["timide", "verlegen"], ["ludiek", "speels"], ["abundant", "overvloedig"],
        ] },
        { t: "try", step: 7, seed: 2 },
      ] },
    ],
    tricks: [
      { title: "Denk aan een tweede betekenis", text: "Sommige woorden hebben er twee. Een ‘vorst’ is ook een koning, en een ‘slot’ is ook het einde. Vind je geen paar, vraag je dan af of een woord iets anders kan betekenen." },
      { title: "Wantrouw het paar dat te makkelijk is", text: "Woorden over hetzelfde onderwerp vallen het eerst op. Controleer met een zin of ze echt hetzelfde of het omgekeerde betekenen." },
      { title: "Beslis snel", text: "Lang nadenken levert hier weinig op. Kies je beste gok, zet er een ster bij en bewaar je tijd voor woorden die je wel kent." },
      { title: "Bouw elke dag aan je woorden", text: "Schrijf elk onbekend woord op met een synoniem en een tegenstelling. Herhaal je lijst een dag later en nog eens na een week. Zo blijft het hangen." },
    ],
  },

  cijferreeksen: {
    intro: [
      "Je krijgt een rij getallen die volgens een vaste regel verandert. Jij zoekt de regel en kiest het volgende getal uit vijf antwoorden.",
      "Er zijn maar een stuk of tien soorten regels. Als je die kent en ze steeds in dezelfde volgorde controleert, hoef je niet meer te gokken waar je moet zoeken.",
    ],
    sections: [
      { id: "verschillen", title: "Schrijf eerst de verschillen op", levels: [1], blocks: [
        { t: "p", text: "Begin altijd hiermee. Schrijf op kladpapier tussen elk paar getallen hoeveel erbij komt of eraf gaat. Zijn alle verschillen gelijk, dan ben je meteen klaar. Zijn ze dat niet, dan wijzen de verschillen je de weg naar de goede regel." },
        { t: "row", row: [12, 19, 26, 33, 40], steps: ["+7", "+7", "+7", "+7", "+7"], next: 47, text: "Elk verschil is 7, dus 40 + 7 = 47." },
        { t: "try", step: 1, seed: 4 },
      ] },
      { id: "keer", title: "Vermenigvuldigen en delen", levels: [2], blocks: [
        { t: "p", text: "Groeit de reeks snel en worden de verschillen steeds groter, deel dan een getal door het getal ervoor. Komt daar steeds hetzelfde uit, dan wordt er vermenigvuldigd. Wordt een reeks snel kleiner, dan wordt er gedeeld." },
        { t: "row", row: [3, 6, 12, 24, 48], steps: ["×2", "×2", "×2", "×2", "×2"], next: 96, text: "Elk getal is het dubbele van het vorige." },
        { t: "row", row: [162, 54, 18, 6], steps: [":3", ":3", ":3", ":3"], next: 2, text: "Elk getal is een derde van het vorige." },
        { t: "try", step: 2, seed: 2 },
      ] },
      { id: "om-en-om", title: "Twee sprongen om en om", levels: [3], blocks: [
        { t: "p", text: "Gaat de reeks op en neer, maar loopt hij langzaam op? Dan wisselen twee sprongen elkaar af. In de verschillen zie je dan steeds hetzelfde tweetal terugkomen." },
        { t: "row", row: [10, 16, 14, 20, 18, 24], steps: ["+6", "−2", "+6", "−2", "+6", "−2"], next: 22, text: "Na +6 is −2 aan de beurt, dus 24 − 2 = 22." },
        { t: "p", text: "Let goed op welke sprong nu aan de beurt is. Het antwoord met de verkeerde sprong, hier 30, staat er meestal ook tussen." },
        { t: "try", step: 3, seed: 5 },
      ] },
      { id: "groeien", title: "Sprongen die groeien", levels: [4], blocks: [
        { t: "p", text: "Zijn de verschillen niet gelijk, maar lopen ze zelf netjes op? Zoek dan de regel in de verschillen. Je lost eigenlijk een tweede, makkelijkere reeks op." },
        { t: "row", row: [5, 7, 11, 17, 25, 35], steps: ["+2", "+4", "+6", "+8", "+10", "+12"], next: 47, text: "De verschillen worden steeds 2 groter. Het volgende verschil is 12, dus 35 + 12 = 47." },
        { t: "try", step: 4, seed: 10 },
      ] },
      { id: "keer-plus", title: "Keer en plus in één stap", levels: [5], blocks: [
        { t: "p", text: "Soms is elk getal bijna het dubbele of het driedubbele van het vorige. Verdubbel dan een getal en kijk hoeveel je ernaast zit. Doe dat bij twee stappen. Zit je er steeds evenveel naast, dan heb je de regel." },
        { t: "row", row: [3, 7, 15, 31, 63], steps: ["×2 +1", "×2 +1", "×2 +1", "×2 +1", "×2 +1"], next: 127, text: "Twee keer 3 is 6, en er staat 7. Twee keer 7 is 14, en er staat 15. Je zit er steeds 1 naast, dus 2 × 63 + 1 = 127." },
        { t: "try", step: 5, seed: 3 },
      ] },
      { id: "twee-reeksen", title: "Twee reeksen door elkaar", levels: [6], blocks: [
        { t: "p", text: "Springt de reeks heen en weer tussen grote en kleine getallen, of is hij opvallend lang? Sla dan steeds een getal over. Je leest het eerste, derde en vijfde getal als één reeks, en het tweede, vierde en zesde als een andere." },
        { t: "table", head: ["Reeks", "Getallen", "Regel"], rows: [["Hele reeks", "4, 50, 7, 46, 10, 42, 13, ?", "springt heen en weer"], ["Plaats 1, 3, 5, 7", "4, 7, 10, 13", "steeds +3"], ["Plaats 2, 4, 6, 8", "50, 46, 42, ?", "steeds −4, dus 38"]] },
        { t: "p", text: "Bepaal eerst bij welke van de twee reeksen de open plek hoort. Hier staat hij op plaats 8, dus bij de tweede reeks." },
        { t: "try", step: 6, seed: 6 },
      ] },
      { id: "keer-om-en-om", title: "Keer en plus om en om", levels: [7], blocks: [
        { t: "p", text: "De reeks gaat op en neer, maar de sprongen omhoog worden steeds groter. Dan is een van de twee stappen waarschijnlijk een vermenigvuldiging. Kijk of het tweede getal het dubbele of driedubbele is van het eerste, en het vierde van het derde." },
        { t: "row", row: [4, 8, 5, 10, 7, 14], steps: ["×2", "−3", "×2", "−3", "×2", "−3"], next: 11, text: "Na ×2 is −3 aan de beurt, dus 14 − 3 = 11." },
        { t: "try", step: 7, seed: 2 },
      ] },
      { id: "vorige-twee", title: "De som van de vorige twee", levels: [8], blocks: [
        { t: "p", text: "Lijken de verschillen op de reeks zelf? Tel dan twee getallen naast elkaar op en kijk of het volgende getal eruit komt." },
        { t: "row", row: [3, 5, 8, 13, 21, 34], steps: ["", "3 + 5", "5 + 8", "8 + 13", "13 + 21", "21 + 34"], next: 55, text: "Elk getal is de som van de twee ervoor, dus 21 + 34 = 55." },
        { t: "p", text: "Op dit level kom je ook drie sprongen tegen die zich herhalen. Schrijf genoeg verschillen op om dat te zien." },
        { t: "row", row: [5, 13, 10, 11, 19, 16, 17], steps: ["+8", "−3", "+1", "+8", "−3", "+1", "+8"], next: 25, text: "De sprongen +8, −3 en +1 herhalen zich. Nu is +8 weer aan de beurt." },
        { t: "try", step: 8, seed: 4 },
      ] },
      { id: "kwadraten", title: "Kwadraten en factoren die groeien", levels: [9], blocks: [
        { t: "p", text: "Leer de kwadraten tot en met 15² uit je hoofd: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196 en 225. Een reeks ligt vaak een vast getal boven of onder die kwadraten. Je herkent het ook aan verschillen die steeds 2 groter worden." },
        { t: "row", row: [11, 18, 27, 38, 51], steps: ["+7", "+9", "+11", "+13", "+15"], next: 66, text: "Dit zijn 3², 4², 5², 6² en 7², steeds plus 2. Dan volgt 8² + 2 = 66." },
        { t: "p", text: "Kijk ook of de verschillen steeds verdubbelen, of dat de factor zelf groeit." },
        { t: "row", row: [5, 7, 11, 19, 35, 67], steps: ["+2", "+4", "+8", "+16", "+32", "+64"], next: 131, text: "Het verschil verdubbelt elke stap, dus 67 + 64 = 131." },
        { t: "row", row: [2, 4, 12, 48, 240], steps: ["×2", "×3", "×4", "×5", "×6"], next: 1440, text: "De factor wordt steeds 1 groter, dus 240 × 6 = 1440." },
        { t: "try", step: 9, seed: 6 },
      ] },
      { id: "overzicht", title: "Welke regel probeer je wanneer?", levels: [10], blocks: [
        { t: "p", text: "Dit overzicht vat alles samen. Leer het uit je hoofd. Op de test kijk je naar de reeks, herken je het patroon en probeer je meteen de juiste regel." },
        { t: "table", head: ["Wat je ziet", "Wat je probeert"], rows: [
          ["Rustig omhoog of omlaag", "gelijke verschillen"],
          ["Steeds sneller omhoog", "verschillen die groeien, daarna kwadraten"],
          ["Heel snel omhoog of omlaag", "vermenigvuldigen of delen, eventueel met plus of min"],
          ["Op en neer, met kleine sprongen", "twee of drie sprongen die zich herhalen"],
          ["Op en neer, met groeiende sprongen", "keer en plus om en om"],
          ["Grote en kleine getallen wisselen elkaar af", "twee reeksen door elkaar"],
          ["De verschillen lijken op de reeks zelf", "de som van de vorige twee"],
        ] },
      ] },
    ],
    tricks: [
      { title: "Controleer aan de achterkant", text: "De eerste getallen passen vaak op meerdere regels. Test je regel daarom ook op de laatste twee getallen. Klopt hij daar, dan zit je goed." },
      { title: "Tel hoeveel getallen er staan", text: "Een reeks met zeven of meer getallen is vaak een dubbele reeks, of een reeks met drie sprongen die zich herhalen." },
      { title: "Kijk wat niet kan", text: "Weet je de regel niet, kijk dan of het volgende getal omhoog of omlaag moet. Daarmee streep je vaak al twee antwoorden weg voordat je gokt." },
      { title: "Schrijf klein en netjes", text: "De meeste fouten zijn geen denkfouten, maar rekenfouten in de verschillen. Schrijf ze onder de reeks en reken ze één keer goed uit." },
    ],
  },

  controleren: {
    intro: [
      "Je ziet twee rijen letters of cijfers en geeft aan of ze precies gelijk zijn. Dat kan iedereen. Het gaat hier om snelheid en om je concentratie.",
      "Er is weinig tijd en bijna niemand krijgt alles af. Je wint punten met een vast ritme waarin je weinig fouten maakt.",
    ],
    sections: [
      { id: "groepjes", title: "Lees in groepjes", levels: [1, 2, 3], blocks: [
        { t: "p", text: "Wie teken voor teken vergelijkt, moet zijn ogen heel vaak heen en weer bewegen. Dat kost de meeste tijd. Lees daarom in groepjes van twee of drie, zoals je een telefoonnummer onthoudt. Bij vijf tekens kijk je dan nog maar twee keer." },
        { t: "table", head: ["Rij", "Zo lees je hem", "Aantal keer kijken"], rows: [["48172", "481 en 72", "2"], ["KTRPAN", "KTR en PAN", "2"], ["7391584", "739, 15 en 84", "3"], ["H4KD92WXPS", "H4K, D92 en WXPS", "3"]] },
        { t: "p", text: "Zeg de groepjes in jezelf. Letters worden dan bijna een woordje, zoals ‘PAN’. Je hoort een verschil soms eerder dan je het ziet." },
        { t: "try", step: 1, seed: 8 },
      ] },
      { id: "lijken", title: "Tekens die op elkaar lijken", levels: [4, 5, 6], blocks: [
        { t: "p", text: "Er zijn twee soorten verschillen. Er kan één teken vervangen zijn door een teken dat erop lijkt. Of twee tekens naast elkaar zijn verwisseld, zoals 4817 en 4871. Verwisselde tekens mis je het makkelijkst, omdat alle tekens er gewoon in zitten." },
        { t: "table", head: ["Lijken op elkaar", "Waar je op let"], rows: [["3 en 8", "is de linkerkant open of dicht?"], ["6 en 9", "zit het rondje onder of boven?"], ["1 en 7", "is er een dakje?"], ["2 en 5", "welke kant op loopt de bocht?"], ["O en Q", "is er een staartje?"], ["C en G", "is er een streepje aan het eind?"], ["E en F", "is er een streep onderaan?"], ["M en N, V en W", "tel de punten"], ["B, P en R", "kijk alleen naar de onderkant"], ["K en X", "is de linkerkant recht?"]] },
        { t: "p", text: "Vergelijk een groepje dus op twee dingen: staan dezelfde tekens er, en staan ze in dezelfde volgorde?" },
        { t: "try", step: 4, seed: 6 },
      ] },
      { id: "lang", title: "Lange rijen", levels: [7, 8, 9, 10], blocks: [
        { t: "p", text: "Bij acht tot tien tekens deel je de rij in drie of vier groepjes. Neem steeds dezelfde verdeling, zodat je er niet over hoeft na te denken. Stop zodra je een verschil ziet. De rest van de rij doet er dan niet meer toe." },
        { t: "p", text: "Fouten zitten vaak in het midden, want daar let je het minst op. Geef het middelste groepje daarom bewust aandacht. Het begin en het eind zie je bijna vanzelf." },
        { t: "p", text: "Kijk maar één keer en kies. Wie elke rij twee keer nakijkt, haalt misschien één fout minder, maar beantwoordt ook veel minder rijen." },
        { t: "try", step: 7, seed: 4 },
      ] },
    ],
    tricks: [
      { title: "Zoek je ritme", text: "Begin een fractie rustiger dan je kunt en houd dat vol. Een gelijkmatig tempo levert meer op dan sprinten en stilvallen." },
      { title: "Houd je scherm goed", text: "Ga recht voor je scherm zitten en houd de twee rijen in één blik. Volg eventueel met je vinger of je pen waar je bent." },
      { title: "Een fout is al voorbij", text: "Merk je dat je iets verkeerd hebt gekozen, ga dan door. Eén rij is weinig waard. Je concentratie kwijtraken kost je er meteen vijf." },
      { title: "Oefen kort en vaak", text: "Twee rondes per keer is genoeg. Daarna zakt je aandacht en oefen je vooral slordigheid. Doe liever later op de dag nog een ronde." },
    ],
  },

  spiegelbeelden: {
    intro: [
      "Boven zie je een figuur. Daaronder staan er zes. Vier daarvan zijn hetzelfde figuur, maar gedraaid. Twee zijn omgeklapt, zoals in een spiegel, en daarna ook gedraaid. Die twee zoek je.",
      "Het hele figuur in je hoofd ronddraaien kost veel tijd. Dat hoeft niet. Linksaf blijft linksaf, hoe je een figuur ook draait. Alleen bij spiegelen wordt links rechts.",
    ],
    sections: [
      { id: "route", title: "Een lijn: loop de route", levels: [1, 4, 7], blocks: [
        { t: "p", text: "Doe alsof je over de lijn loopt. Kies een begin dat je overal herkent, zoals het langste stuk. Onthoud bij welke bocht je linksaf en bij welke je rechtsaf gaat. Loop daarna in elk figuur dezelfde route." },
        { t: "figs", items: [
          { fig: drawStrokes(route, 0, false), label: "Voorbeeld: een lijn met twee bochten", text: "Voorbeeld. Begin bij het rondje: rechtsaf en weer rechtsaf." },
          { fig: drawStrokes(route, turn(130), false), label: "Hetzelfde figuur, gedraaid", text: "Gedraaid. Nog steeds rechtsaf en weer rechtsaf." },
          { fig: drawStrokes(route, turn(40), true), label: "Hetzelfde figuur, gespiegeld", text: "Gespiegeld. Nu ga je linksaf en weer linksaf." },
        ] },
        { t: "p", text: "Je hoeft meestal alleen de eerste bocht te controleren. Gaat die de andere kant op, dan is het figuur gespiegeld. Heeft de lijn meer bochten, onthoud dan een kort rijtje, bijvoorbeeld ‘rechts, links, rechts’. In het spiegelbeeld wordt dat ‘links, rechts, links’." },
        { t: "try", step: 1, seed: 5 },
      ] },
      { id: "wijzer", title: "Een vorm met een punt: kijk mee", levels: [2, 5, 8], blocks: [
        { t: "p", text: "Steekt er ergens een punt uit, kijk dan in gedachten mee in die richting. Vraag je af: ligt het kleine streepje links of rechts van mij? Bij een gedraaid figuur blijft dat gelijk. Bij een gespiegeld figuur ligt het aan de andere kant." },
        { t: "figs", items: [
          { fig: drawStrokes(pointer, 0, false), label: "Voorbeeld: een rechthoek met een punt en een streepje", text: "Voorbeeld. Kijk mee met de punt: het streepje ligt rechts." },
          { fig: drawStrokes(pointer, turn(235), false), label: "Hetzelfde figuur, gedraaid", text: "Gedraaid. Kijk weer mee met de punt: rechts." },
          { fig: drawStrokes(pointer, turn(60), true), label: "Hetzelfde figuur, gespiegeld", text: "Gespiegeld. Nu ligt het streepje links." },
        ] },
        { t: "p", text: "Staan er meer tekens in, kies er dan één en negeer de rest. Neem het teken dat het verst van de middellijn ligt. Dan is links of rechts het duidelijkst." },
        { t: "try", step: 2, seed: 4 },
      ] },
      { id: "op-een-lijn", title: "Vormen op een lijn: lees de volgorde", levels: [3, 6, 9], blocks: [
        { t: "p", text: "Staan er vormen op een lange lijn, draai de lijn dan in gedachten zo dat de vormen erbovenop staan. Lees ze van links naar rechts, net als een woord. Bij een gedraaid figuur is de volgorde gelijk, bij een gespiegeld figuur is hij andersom." },
        { t: "figs", items: [
          { fig: drawStrokes(onLine, 0, false), label: "Voorbeeld: een driehoek en een blokje op een lijn", text: "Voorbeeld. Van links naar rechts: driehoek, blokje." },
          { fig: drawStrokes(onLine, turn(150), false), label: "Hetzelfde figuur, gedraaid", text: "Gedraaid. Zet het rechtop: weer driehoek, blokje." },
          { fig: drawStrokes(onLine, turn(-35), true), label: "Hetzelfde figuur, gespiegeld", text: "Gespiegeld. Nu lees je blokje, driehoek." },
        ] },
        { t: "p", text: "Zitten er vormen aan twee kanten van de lijn, loop dan in gedachten van de ene vorm naar de andere. Onthoud aan welke kant de eerste vorm ligt, bijvoorbeeld ‘van driehoek naar blokje, driehoek links’." },
        { t: "try", step: 3, seed: 6 },
      ] },
      { id: "alles", title: "Kies snel je methode", levels: [10], blocks: [
        { t: "p", text: "In level 10 staan de drie soorten door elkaar. Bepaal dus eerst welk soort figuur je ziet. Gebruik daarna altijd dezelfde vraag voor alle zes de figuren." },
        { t: "table", head: ["Wat je ziet", "Wat je vraagt"], rows: [["Een lijn met bochten", "Ga ik bij de eerste bocht links of rechts?"], ["Een vorm met een punt", "Ligt het teken links of rechts als ik meekijk?"], ["Vormen op een lijn", "In welke volgorde staan ze?"]] },
      ] },
    ],
    tricks: [
      { title: "Begin bij het makkelijkste figuur", text: "Zoek eerst een figuur dat bijna dezelfde stand heeft als het voorbeeld. Daar zie je links en rechts het snelst, en je oefent meteen je vraag." },
      { title: "Draai je hoofd of je papier", text: "Staat een figuur bijna op zijn kop, kantel dan je hoofd. Je kunt het figuur ook snel overtekenen en je papier draaien." },
      { title: "Vergelijk ze met elkaar", text: "Heb je één gespiegeld figuur gevonden, dan is het andere daar een gedraaide versie van. Je hebt nu twee voorbeelden om mee te vergelijken." },
      { title: "Stop bij twee", text: "Er zijn altijd precies twee gespiegelde figuren. Heb je ze gevonden, dan hoef je de andere niet meer te controleren." },
    ],
  },

  woordanalogieen: {
    intro: [
      "Je krijgt twee woorden die iets met elkaar te maken hebben, en een derde woord. Jij kiest het vierde woord, zodat het tweede paar hetzelfde verband heeft als het eerste.",
      "De woorden zelf zijn meestal niet moeilijk. De foute antwoorden horen vaak bij hetzelfde onderwerp. Je moet het verband dus precies onder woorden brengen.",
    ],
    sections: [
      { id: "zin", title: "Maak er een zin van", levels: [1, 2], blocks: [
        { t: "p", text: "Maak met het eerste paar een korte zin die het verband uitlegt. Zet daarna het derde woord in precies dezelfde zin. Bedenk zelf een antwoord voordat je naar de opties kijkt. Je laat je dan minder makkelijk afleiden." },
        { t: "sum", prompt: "kraan : water = lamp : …", lines: ["Zin: een kraan geeft water.", "Dezelfde zin: een lamp geeft …", "Het antwoord is licht. ‘Stroom’ en ‘plafond’ horen ook bij een lamp, maar passen niet in de zin."] },
        { t: "p", text: "Houd de volgorde vast. In ‘teen : voet’ staat het deel voorop. Dan moet in het tweede paar het deel ook voorop staan." },
        { t: "table", head: ["Verband", "Zin", "Voorbeeld"], rows: [["Gereedschap en gebruik", "met een A kun je B", "schaar : knippen"], ["Dier en jong", "een jonge A heet een B", "kip : kuiken"], ["Bewoner en woning", "een A woont in een B", "beer : hol"], ["Deel en geheel", "een A zit aan of in een B", "mouw : jas"], ["Tegenstelling", "A is het omgekeerde van B", "nat : droog"], ["Maker en product", "een A maakt een B", "architect : ontwerp"]] },
        { t: "try", step: 1, seed: 10 },
      ] },
      { id: "preciezer", title: "Maak je zin preciezer", levels: [3, 4], blocks: [
        { t: "p", text: "Passen er twee antwoorden, dan is je zin te ruim. ‘Hoort bij’ past bijna overal op. Vraag je af wat het eerste woord precies met het tweede doet, en maak je zin opnieuw." },
        { t: "sum", prompt: "thermometer : temperatuur = weegschaal : …", lines: ["Te ruim: een thermometer hoort bij temperatuur. Dan passen ‘keuken’ en ‘gewicht’ allebei.", "Preciezer: met een thermometer meet je de temperatuur.", "Met een weegschaal meet je het gewicht."] },
        { t: "table", head: ["Verband", "Zin", "Voorbeeld"], rows: [["Soort en groep", "A is een soort B", "den : boom"], ["Eén en verzameling", "veel A samen vormen een B", "vogel : zwerm"], ["Meten", "met een A meet je B", "klok : tijd"], ["Sterker", "B is een sterkere vorm van A", "fris : ijskoud"], ["Nodig hebben", "A werkt niet zonder B", "auto : brandstof"], ["Bedoeld voor", "een A is een ruimte voor B", "kast : kleding"]] },
        { t: "try", step: 3, seed: 10 },
      ] },
      { id: "volgorde", title: "Beroep, oorzaak en volgorde", levels: [5, 6], blocks: [
        { t: "p", text: "Bij beroepen zijn er veel verbanden mogelijk: waar iemand werkt, wat diegene maakt, wat diegene onderzoekt of wie diegene leidt. Kies het verband dat het eerste paar echt laat zien." },
        { t: "p", text: "Bij tijd en oorzaak telt de richting. Komt het eerste woord eerder, dan moet dat in het tweede paar ook zo zijn." },
        { t: "table", head: ["Verband", "Zin", "Voorbeeld"], rows: [["Onderzoeken", "een A bestudeert B", "bioloog : leven"], ["Behandelen", "een A behandelt B", "tandarts : gebit"], ["Leiden", "een A leidt een B", "coach : team"], ["Volgorde", "A komt vóór B", "zaaien : oogsten"], ["Ontbreken", "A is er als er geen B is", "droogte : regen"], ["Zintuig", "met B kun je A", "ruiken : neus"]] },
        { t: "try", step: 5, seed: 5 },
      ] },
      { id: "abstract", title: "Abstracte verbanden", levels: [7, 8], blocks: [
        { t: "p", text: "Bij abstracte woorden zoals ‘moed’ of ‘zuinigheid’ kun je je niets concreets voorstellen. Bedenk daarom een persoon of een situatie bij het woord. Dan zie je sneller wat het verband is." },
        { t: "sum", prompt: "zuinigheid : gierigheid = zelfvertrouwen : …", lines: ["Beeld: iemand let op zijn geld, maar slaat door.", "Zin: te veel zuinigheid wordt gierigheid.", "Te veel zelfvertrouwen wordt arrogantie. ‘Trots’ komt in de buurt, maar is geen doorgeslagen vorm."] },
        { t: "table", head: ["Verband", "Zin", "Voorbeeld"], rows: [["Te veel", "te veel A wordt B", "vlijt : werkverslaving"], ["Gevolg", "A leidt tot B", "oefening : vaardigheid"], ["Middel tegen", "A helpt tegen B", "zonnebrand : verbranding"], ["Omgekeerd proces", "A is het omgekeerde van B", "bevriezen : ontdooien"], ["Tekort", "een A mist vooral B", "lafaard : moed"], ["Verslag", "een A beschrijft een B", "notulen : vergadering"]] },
        { t: "try", step: 7, seed: 3 },
      ] },
      { id: "vaktaal", title: "Vaktaal", levels: [9, 10], blocks: [
        { t: "p", text: "Op de hoogste levels komt er kennis bij uit natuurkunde, biologie en de zorg. Het verband is dan vaak eenvoudig, maar je moet de woorden kennen. Deze verbanden komen vaak terug." },
        { t: "table", head: ["Verband", "Voorbeelden"], rows: [["Grootheid en eenheid", "kracht : newton, spanning : volt, druk : pascal, energie : joule"], ["Ontsteking en orgaan", "hepatitis : lever, nefritis : nier, dermatitis : huid"], ["Vakterm en gewoon woord", "fractuur : botbreuk, hematoom : bloeduitstorting"], ["Stof en soort", "insuline : hormoon, pepsine : enzym"], ["Leer en onderwerp", "ethiek : goed en kwaad, logica : geldig redeneren"], ["Remmen", "rem : snelheid, demper : geluid"]] },
        { t: "p", text: "Ken je het eerste paar niet, kijk dan naar het derde woord en de antwoorden. Vraag je bij elk antwoord af welk verband het zou geven. Streep antwoorden weg die alleen bij het onderwerp passen." },
        { t: "try", step: 9, seed: 6 },
      ] },
    ],
    tricks: [
      { title: "Draai de paren om", text: "Lukt het niet van links naar rechts, vergelijk dan het eerste met het derde woord. ‘Vinger : hand = teen : voet’ klopt ook als ‘vinger : teen = hand : voet’." },
      { title: "Let op de woordsoort", text: "Is het tweede woord een werkwoord, dan is het antwoord dat meestal ook. Daarmee streep je snel een optie weg." },
      { title: "Hetzelfde onderwerp is verdacht", text: "Bij ‘weegschaal’ horen ook ‘keuken’ en ‘dieet’. Zulke antwoorden voelen goed, maar passen niet in je zin. Vertrouw op de zin." },
      { title: "Vraag naar het waarom", text: "Kijk bij elke fout in de uitleg welk verband het was. Na een paar rondes herken je de meeste verbanden in één oogopslag." },
    ],
  },

  exclusie: {
    intro: [
      "Je ziet vijf figuren. Vier daarvan volgen dezelfde regel, en eentje niet. Die ene kies je. De regel staat er niet bij, dus die moet je zelf ontdekken.",
      "De figuren verschillen op allerlei manieren die er niet toe doen. Met een vaste lijst van dingen die je controleert, vind je de regel zonder te gokken.",
    ],
    sections: [
      { id: "kijklijst", title: "Loop een vaste kijklijst af", levels: [10], blocks: [
        { t: "p", text: "Begin met wat je het snelst ziet en ga daarna pas naar wat meer werk kost. Loop de lijst altijd in deze volgorde af. Na een paar rondes doe je dat vanzelf." },
        { t: "table", head: ["Stap", "Waar je naar kijkt"], rows: [["1. Aantal", "Hoeveel stippen, lijnen of vormen zijn er?"], ["2. Vorm en grootte", "Zijn vormen gelijk? Welke is het grootst?"], ["3. Plaats", "Binnen of buiten? Naast of tegenover elkaar? In het midden?"], ["4. Zwart en wit", "Hoeveel van elk? Wat is het verschil?"], ["5. Hoeken", "Hoeveel hoeken? Hangt dat samen met een ander aantal?"], ["6. Richting", "Waar wijst iets heen? Met de klok mee of tegen de klok in?"], ["7. Spiegeling", "Is één figuur omgeklapt?"]] },
        { t: "p", text: "Verschilt iets bij alle vijf de figuren, dan is dat zelf niet de regel. Hebben de figuren bijvoorbeeld allemaal een andere vorm, dan gaat het niet om die vorm, maar om iets wat ze ondanks die verschillen delen." },
      ] },
      { id: "aantal-plaats", title: "Aantal, plaats, vorm en hoek", levels: [1, 2], blocks: [
        { t: "p", text: "De eerste regels gaan over één kenmerk. Tel de onderdelen, kijk of iets binnen of buiten een vorm ligt, of vergelijk een grote vorm met een kleine. Bij twee lijnen vergelijk je hoe ver ze uit elkaar staan." },
        { t: "p", text: "Formuleer de regel altijd voor vier figuren, bijvoorbeeld: ‘in vier figuren ligt de stip binnen de vorm’. ‘Dit is de enige zeshoek’ is geen regel, want dat zegt niets over de andere vier." },
        { t: "try", step: 1, seed: 6 },
      ] },
      { id: "ligging", title: "Hoe onderdelen ten opzichte van elkaar liggen", levels: [3, 4], blocks: [
        { t: "p", text: "Zegt het aantal niets, kijk dan naar de ligging. Overlappen de vormen elkaar? Welke staat in het midden? Liggen twee onderdelen naast of tegenover elkaar? De figuren zijn vaak gedraaid. Boven, onder, links en rechts zeggen dan niets, maar de afstand tussen twee onderdelen wel." },
        { t: "p", text: "Bij een cirkel met vakken tel je hoeveel lege vakken er tussen de zwarte zitten. Neem steeds de korte kant." },
        { t: "try", step: 4, seed: 5 },
      ] },
      { id: "richting", title: "Richting en spiegeling", levels: [5, 6], blocks: [
        { t: "p", text: "Staat er een pijl, vraag je dan af waar hij naartoe wijst. Het gaat bijna nooit om omhoog of omlaag, maar om het onderdeel waar hij naar wijst." },
        { t: "p", text: "Zie je vijf keer hetzelfde figuur in een andere stand, dan is er één gespiegeld. Gebruik de methode van het onderdeel Spiegelbeelden: loop de lijn langs en kijk of je bij de eerste bocht links of rechts gaat." },
        { t: "try", step: 6, seed: 4 },
      ] },
      { id: "aantallen", title: "Aantallen en hoeken vergelijken", levels: [7, 8], blocks: [
        { t: "p", text: "Nu verschilt het aantal per figuur. De regel zit dan in het verband tussen twee aantallen. Schrijf bij elk figuur twee getallen op, bijvoorbeeld het aantal zwarte en witte rondjes. Kijk daarna wat er bij vier figuren gelijk is." },
        { t: "table", head: ["Figuur", "Zwart", "Wit", "Verschil"], rows: [["a", "3", "2", "1"], ["b", "5", "4", "1"], ["c", "4", "2", "2"], ["d", "2", "1", "1"], ["e", "4", "3", "1"]] },
        { t: "p", text: "Hier is figuur c de uitzondering. De aantallen zijn overal anders, maar het verschil is bij vier figuren 1. Probeer steeds drie dingen: zijn de aantallen gelijk, is het verschil gelijk, of is de som gelijk? Bij hoeken werkt het net zo. Een driehoek telt voor 3 en een zeshoek voor 6." },
        { t: "try", step: 8, seed: 6 },
      ] },
      { id: "snijpunten", title: "Snijpunten en draairichting", levels: [9], blocks: [
        { t: "p", text: "Zie je losse lijnen die elkaar kruisen, tel dan de kruispunten. Zet bij het tellen je pen op elk punt, zodat je er geen overslaat of dubbel telt." },
        { t: "p", text: "Staan er een open en een zwarte stip op een cirkel, ga dan van de open naar de zwarte stip langs de kortste weg. Kijk of je met de klok mee gaat of ertegenin. Doe dit bij alle vijf vanaf dezelfde soort stip." },
        { t: "try", step: 9, seed: 5 },
      ] },
    ],
    tricks: [
      { title: "Vergelijk de twee vreemdste figuren", text: "Neem twee figuren die het minst op elkaar lijken en zoek wat ze toch gemeen hebben. Er zijn weinig overeenkomsten, dus je komt snel bij de regel uit." },
      { title: "Controleer de vier, niet de ene", text: "Denk je dat je hem hebt, loop dan kort langs de andere vier. Klopt de regel bij alle vier, dan zit je goed. Klopt hij bij drie, zoek dan verder." },
      { title: "Schrijf getallen op", text: "Zodra er iets te tellen valt, schrijf je de aantallen onder elkaar. Verbanden zie je op papier veel sneller dan in je hoofd." },
      { title: "Laat op tijd los", text: "Heb je de hele lijst gehad en zie je niets, kies dan het figuur dat het meest opvalt. Zet er een ster bij en ga door." },
    ],
  },
};

/** The section that explains a level. */
export const sectionFor = (part: PartId, step: number) => theory[part].sections.find((s) => s.levels.includes(step))!;
