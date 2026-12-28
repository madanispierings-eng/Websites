import type { RouteDefinition } from "../routes";
import { alexB, samB } from "./second-body";
import { chain, choice, classify, each, hotspot, introduction, multi, order, sides, task } from "./build";

const QUADRICEPS = ["m.rectus.femoris", "m.vastus.lateralis", "m.vastus.medialis", "m.vastus.intermedius"];
const HAMSTRINGS = ["m.biceps.femoris", "m.semitendinosus", "m.semimembranosus"];
const INNER = ["m.adductor.longus", "m.adductor.brevis", "m.adductor.magnus", "m.gracilis", "m.pectineus"];

const thighErrors = {
  ...each(sides(QUADRICEPS, "L"), "Dit is de goede groep, maar aan Sams linkerkant. In vooraanzicht staat rechts van Sam links in beeld."),
  ...each(sides(INNER, "R"), "Deze spier ligt aan de binnenzijde van het bovenbeen. Ga verder naar voren en naar buiten."),
  "m.sartorius.R": "Dit is de kleermakersspier, een smalle band die schuin over de voorzijde loopt. De grote spiergroep ligt eronder en ernaast.",
  "m.tensor.fasciae.latae.R": "Deze spier ligt hoog aan de buitenkant van de heup, niet midden op het bovenbeen.",
  "*": "Zoek eerst Sams rechterbovenbeen en kies dan de grote spiergroep tussen heup en knieschijf.",
};

export const sam: RouteDefinition = introduction({
  routeId: "welke-kant", version: 3, title: "Welke kant bedoel je?", complaint: "Een tekening van het been begrijpen", theme: "Bewegen", level: 1, second: samB,
  requiredBuildings: ["skelet", "spieren"],
  patient: { name: "Sam", age: 24, opening: "Ik moet voor een sportles de voorkant van mijn rechterbovenbeen kunnen aanwijzen. Op die tekening raak ik links en rechts kwijt." },
  objectives: [
    { id: "s1", label: "Bepalen vanuit wie je een zijde benoemt" }, { id: "s2", label: "Zijde herkennen" }, { id: "s3", label: "Spiergroep aanwijzen" },
    { id: "s4", label: "Beweging koppelen" }, { id: "s5", label: "Kort uitleggen aan Sam" },
  ],
  nodes: [
    {
      id: "s1", kind: "opdracht", buildingId: "skelet", objectiveId: "s1", title: "Samen naar de tekening", practiceLabel: "Oriëntatie bepalen",
      scene: "In het onderwijscentrum legt Sam de tekening op tafel. Het lichaam op de tekening kijkt jullie aan. Sam wijst van de ene naar de andere kant en aarzelt.",
      task: task("Sam vraagt hoe je afspreekt wat links en rechts is op een tekening van een lichaam.", [
        choice("wie", "Kies vanuit wie je de zijde benoemt.", { a: "Vanuit jou, zoals je naar de tekening kijkt", b: "Vanuit Sam, dus vanuit het lichaam zelf", c: "Vanuit de tekening, links is de linkerrand" }, ["b"], {
          a: "Dan zou rechts veranderen zodra jij ergens anders gaat staan. De afspraak hangt niet af van de kijker.",
          c: "Dan zou rechts omwisselen bij een achteraanzicht. De rand van het papier is geen houvast.",
        }),
      ], "Links en rechts horen altijd bij de persoon zelf. In vooraanzicht staat Sams rechterkant daardoor links in beeld.", { context: "Op de tekening staat het lichaam in vooraanzicht: het gezicht is naar jullie toe gericht.", hint: "Bedenk wat er met rechts gebeurt als Sam zich omdraait." }),
      replyRight: "Dus het gaat om mijn eigen rechterkant, waar jij ook staat.", replyWrong: "Wacht, wat gebeurt er dan als ik me omdraai?",
      remediation: {
        text: "Bekijk het lichaam nu van achteren. Je kijkt dan tegen Sams rug aan. Links en rechts blijven van Sam, maar ze staan op een andere plek in beeld. In achteraanzicht staat Sams rechterkant ook rechts in beeld.",
        task: task("Oriënteer je opnieuw op het achteraanzicht.", [
          hotspot("arm", "Tik op een bot van Sams rechterarm of rechterschouder.", "skelet.achter", sides(["humerus", "radius", "ulna", "scapula", "clavicula"], "R"), {
            ...each(sides(["humerus", "radius", "ulna", "scapula", "clavicula"], "L"), "Je kijkt nu tegen de rug aan. Sams rechterkant staat rechts in beeld."),
            "*": "Kies een bot tussen de schouder en de pols, aan Sams rechterkant.",
          }),
        ], "Van achteren gezien vallen jouw rechts en Sams rechts samen. Van voren gezien zijn ze gespiegeld."),
      },
      next: "s2",
    },
    {
      id: "s2", kind: "opdracht", buildingId: "skelet", objectiveId: "s2", title: "Het bot onder het bovenbeen", practiceLabel: "Zijde herkennen", critical: true,
      scene: "Sam staat weer in vooraanzicht. \"Eerst het bot dan. Waar zit dat bij mij?\"",
      task: task("Wijs het bot van Sams rechterbovenbeen aan.", [
        hotspot("bot", "Tik op het rechter [[dijbeen|femur]] van Sam.", "skelet.voor", ["femur.R"], {
          "femur.L": "Dit is het goede bot, maar aan Sams linkerkant. Sam kijkt je aan, dus Sams rechts staat links in beeld.",
          "*": "Het bovenbeen loopt van de heup tot de knie. Zoek het lange bot tussen die twee gewrichten.",
        }, { critical: true }),
      ], "Het dijbeen is het lange bot tussen heup en knie. In vooraanzicht staat het rechter dijbeen links in beeld.", { hint: "Bepaal eerst welke kant van het beeld bij Sams rechterkant hoort." }),
      replyRight: "En welke spieren liggen daar dan voor?", replyWrong: "Dus als jij tegenover me staat, lijkt mijn rechts voor jou links?",
      remediation: {
        text: "Vergelijk de twee zijden en de grenzen van het bovenbeen. Het bovenbeen begint bij de heup en eindigt bij de knie; daaronder ligt het onderbeen met twee botten. De zijde lees je af vanuit Sam.",
        task: task("Probeer het nog eens, nu van achteren gezien.", [
          hotspot("bot", "Tik op Sams rechter [[dijbeen|femur]] in dit achteraanzicht.", "benen.achter", ["femur.R"], {
            "femur.L": "Dit is links. Van achteren gezien staat Sams rechterkant ook rechts in beeld.",
            "*": "Dit bot ligt buiten het bovenbeen. Zoek tussen heup en knie.",
          }),
        ], "Hetzelfde bot, een ander aanzicht: de zijde hoort bij Sam en verandert niet mee met jouw plek."),
      },
      next: "s3",
    },
    {
      id: "s3", kind: "opdracht", buildingId: "spieren", objectiveId: "s3", title: "De laag eroverheen", practiceLabel: "Spiergroep aanwijzen",
      scene: "In de Spierarena ligt een beeld van hetzelfde been klaar, nu met de spieren erop. Een been bestaat uit drie lagen: huid, spieren en bot. Sam wil de voorkant zien.",
      task: task("Zoek de spiergroep aan de voorzijde van Sams rechterbovenbeen.", [
        choice("laag", "Welke laag heb je nodig?", { a: "De huid", b: "De botten", c: "De spieren" }, ["c"], {
          a: "De huid bedekt alles. Je hebt de laag nodig die tussen huid en bot ligt.", b: "Het bot heb je net bekeken. Nu gaat het om de laag die ervoor ligt.",
        }),
        hotspot("groep", "Tik op een spier van de grote groep aan de voorzijde van Sams rechterbovenbeen.", "spier.dij.voor", sides(QUADRICEPS, "R"), thighErrors),
      ], "Voor het dijbeen ligt de [[vierhoofdige bovenbeenspier|musculus quadriceps femoris]]. De vier koppen komen samen in de pees rond de knieschijf.", { hint: "De groep bestaat uit vier koppen en loopt naar de knieschijf." }),
      replyRight: "Die voel ik ook als ik mijn been strek.", replyWrong: "Zit die nou voor of achter?",
      remediation: {
        text: "Vergelijk de voorzijde met de achterzijde. Aan de voorzijde zie je de knieschijf en loopt de spiergroep daarnaartoe. Aan de achterzijde ontbreekt de knieschijf en lopen de hamstrings naar beide kanten van de knieholte.",
        task: task("Bekijk beide zijden van het bovenbeen en kies opnieuw.", [
          hotspot("achter", "Tik op een spier midden op de achterzijde van Sams rechterbovenbeen.", "spier.dij.achter", sides([...HAMSTRINGS, "m.adductor.magnus"], "R"), {
            ...each(sides(HAMSTRINGS, "L"), "Van achteren gezien staat Sams rechterkant rechts in beeld."), "*": "Zoek tussen bil en knieholte, in het midden van de achterzijde.",
          }),
          hotspot("voor", "Tik nu op de spiergroep aan de voorzijde van Sams rechterbovenbeen.", "spier.been.voor", sides(QUADRICEPS, "R"), thighErrors),
        ], "Voor en achter hebben elk een eigen spiergroep. De voorste groep loopt naar de knieschijf."),
      },
      next: "s4",
    },
    {
      id: "s4", kind: "opdracht", buildingId: "spieren", objectiveId: "s4", title: "Van spier naar beweging", practiceLabel: "Beweging koppelen",
      scene: "\"In de les strekken we de knie,\" vertelt Sam. Je laat drie bewegingen zien, zodat Sam de juiste kan nadoen.",
      task: task("Koppel de gevraagde kniestrekking aan een beweging.", [
        choice("beweging", "Kies de beweging die bij het strekken van de knie hoort.", { a: "Beweging A", b: "Beweging B", c: "Beweging C" }, ["c"], {
          a: "Hier wordt de hoek tussen boven- en onderbeen juist kleiner. Dat is buigen van de knie.",
          b: "De knie doet hier niet mee. Deze beweging vindt plaats in de heup.",
        }),
      ], "Bij strekken beweegt het onderbeen ten opzichte van het bovenbeen tot ze in één lijn liggen. De spiergroep aan de voorzijde trekt daarbij via de knieschijf aan het scheenbeen.", {
        hint: "Let alleen op de hoek tussen bovenbeen en onderbeen.", motions: [
          { optionId: "a", hip: [0, 0], knee: [0, 110], description: "Sam staat. Het bovenbeen blijft omlaag wijzen en de hiel gaat van de vloer naar de bil." },
          { optionId: "b", hip: [0, 60], knee: [0, 0], description: "Sam staat. Het hele been gaat als één recht geheel naar voren omhoog." },
          { optionId: "c", hip: [90, 90], knee: [90, 0], description: "Sam zit. Het bovenbeen blijft liggen en de voet gaat van onder de knie naar voren omhoog." },
        ],
      }),
      replyRight: "Zo doen we het in de les ook, zittend op de rand.", replyWrong: "Mijn knie voelde bij jouw voorbeeld anders dan in de les.",
      remediation: {
        text: "Volg de hoek in de knie. Bij een recht been is de hoek tussen boven- en onderbeen 180 graden. Wordt de hoek kleiner, dan buigt de knie. Wordt hij groter, dan strekt de knie.",
        task: task("Vergelijk drie bewegingen en let alleen op de kniehoek.", [
          choice("hoek", "Bij welke beweging wordt de kniehoek groter?", { a: "Beweging A", b: "Beweging B", c: "Beweging C" }, ["b"], {
            a: "Hier begint het been recht. De hoek wordt kleiner, dus de knie buigt.", c: "Het been blijft recht. De hoek in de knie verandert niet, alleen die in de heup.",
          }),
        ], "Bij beweging B gaat de knie van gebogen naar recht. De hoek wordt groter, en dat is strekken.", { motions: [
          { optionId: "a", hip: [0, 0], knee: [0, 90], description: "Sam staat. Het been begint recht en de hiel gaat naar achteren omhoog." },
          { optionId: "b", hip: [0, 0], knee: [90, 0], description: "Sam staat. De hiel begint hoog achter het lichaam en de voet zakt naar de vloer." },
          { optionId: "c", hip: [0, 45], knee: [0, 0], description: "Sam staat. Het hele been zwaait als één recht geheel naar voren." },
        ] }),
      },
      next: "zijpad",
    },
    {
      id: "zijpad", kind: "gesprek", buildingId: "spieren", title: "Het andere been",
      scene: "Sam kijkt naar beide benen op het beeld. \"Mag ik het andere been er ook naast houden? Of gaan we door?\" Dit uitstapje telt niet mee voor je resultaat.",
      choices: [{ id: "a", label: "Samen het andere been vergelijken", next: "vergelijken", reply: "Fijn, dan zie ik ze naast elkaar." }, { id: "b", label: "Doorgaan naar het plein", next: "s5", reply: "Goed, dan vatten we het samen." }],
    },
    {
      id: "vergelijken", kind: "gesprek", buildingId: "spieren", title: "Links naast rechts",
      scene: "Sams linkerbeen heeft dezelfde spieren, gespiegeld ten opzichte van het midden van het lichaam. De binnenste kop ligt bij beide benen aan de kant van het andere been. Sam legt een hand op het linkerbovenbeen.",
      choices: [{ id: "a", label: "Bevestig dat dit Sams linkerkant is", next: "s5", reply: "Links van mij, dus rechts in beeld." }, { id: "b", label: "Laat Sam de zijde zelf benoemen", next: "s5", reply: "Dit is mijn linkerbeen, want ik ga uit van mezelf." }],
    },
    {
      id: "s5", kind: "opdracht", buildingId: "plein", objectiveId: "s5", title: "Een uitleg voor onderweg", practiceLabel: "Bot en spier uitleggen",
      scene: "Op het plein pakt Sam een notitieblokje. \"Wat schrijf ik op, zodat ik het straks nog weet?\"",
      task: task("Geef Sam een korte uitleg met twee kaarten.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", {
          a: "Rechts is de kant die op papier rechts staat.", b: "Het dijbeen is het bot, de gemarkeerde spiergroep ligt ervoor.", c: "Het dijbeen is de spier aan de voorkant.", d: "Rechts is jouw rechterkant.",
        }, ["b", "d"], {
          a: "Op een vooraanzicht staat Sams rechterkant juist links op papier.", c: "Sam vraagt: \"Maar welk deel is dan het bot?\" Het dijbeen zelf is het bot.",
        }),
      ], "De zijde hoort bij Sam. Het [[dijbeen|femur]] is het bot en de spiergroep aan de voorzijde ligt ervoor.", { hint: "Eén kaart gaat over de zijde, de andere over de lagen." }),
      replyRight: "Dit kan ik onthouden. Dank je wel.", replyWrong: "Welk deel is nou het bot?",
      remediation: {
        text: "Ga terug naar de lagen. Diep in het bovenbeen ligt het bot. Daaromheen liggen spieren en daar weer omheen onderhuids weefsel en huid.",
        task: task("Zet de lagen aan de voorzijde van het bovenbeen op volgorde.", [
          order("lagen", "Orden van buiten naar binnen.", { a: "Spiergroep aan de voorzijde", b: "Dijbeen", c: "Huid" }, chain("c", "a", "b"), {
            "c>a": "De huid is de buitenste laag.", "a>b": "Het bot ligt het diepst; de spieren liggen eromheen.",
          }),
        ], "Van buiten naar binnen kom je huid, spieren en bot tegen."),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Sam stapt weer op de tram", scene: "Sam wijst nog één keer de voorkant van het rechterbovenbeen aan en stapt in. De uitleg ligt klaar voor de sportles." },
  ],
  summary: "Het vaste uitgangspunt van deze route: links en rechts horen bij Sam. Daarna gingen de opdrachten over het dijbeen, de spiergroep ervoor en het strekken van de knie. Aan het eind kwamen bot en spier samen in één uitleg. Er was geen klacht en er is geen diagnose gesteld.",
  alternative: "Je had ook met het achteraanzicht kunnen beginnen. Daar staan jouw rechts en Sams rechts aan dezelfde kant, waarna je naar voren draait.",
  sourceIds: ["bodyparts3d", "openstax-ap2e", "terminologia-anatomica"],
});

const FRONTAL = ["b.gyrus.frontalis.superior", "b.gyrus.frontalis.medius", "b.gyrus.frontalis.inferior", "b.gyrus.precentralis"];
const TEMPORAL = ["b.gyrus.temporalis.superior", "b.gyrus.temporalis.medius", "b.gyrus.temporalis.inferior", "b.gyrus.fusiformis"];

export const alex: RouteDefinition = introduction({
  routeId: "laag-voor-laag", version: 2, title: "Laag voor laag", complaint: "Een doorsnede van het hoofd begrijpen", theme: "Bouw van het lichaam", level: 1, second: alexB,
  requiredBuildings: ["skelet", "brein"],
  patient: { name: "Alex", age: 21, opening: "Ik heb een doorsnede van het hoofd gekregen voor mijn studie. Ik weet niet eens welke kant voor is." },
  objectives: [
    { id: "a1", label: "Vooraanzicht bepalen" }, { id: "a2", label: "Schedelbot herkennen" }, { id: "a3", label: "Lagen openen en oriënteren" },
    { id: "a4", label: "Hersenkwab herkennen" }, { id: "a5", label: "Bot en hersenen onderscheiden" },
  ],
  nodes: [
    {
      id: "a1", kind: "opdracht", buildingId: "skelet", objectiveId: "a1", title: "Welke kant is voor?", practiceLabel: "Aanzicht bepalen",
      scene: "Alex heeft drie kaartjes met beschrijvingen van een schedel, maar de aanzichten staan er niet bij.",
      task: task("Bepaal bij elke beschrijving vanaf welke kant je naar de schedel kijkt.", [
        classify("aanzicht", "Leg elke beschrijving bij het goede aanzicht.", { voor: "Vooraanzicht", zij: "Zijaanzicht", achter: "Achteraanzicht" }, {
          a: ["Eén slaapbeen en één jukboog liggen vol in beeld.", "zij"], b: ["Twee wandbeenderen en het achterhoofdsbeen, geen oogkassen.", "achter"], c: ["Twee oogkassen met de neusopening ertussen.", "voor"],
        }, {
          a: "Een slaapbeen en jukboog zie je pas helemaal als je van opzij kijkt.", b: "Zonder oogkassen kijk je niet tegen het gezicht aan. Het achterhoofdsbeen ligt achter.", c: "Beide oogkassen met de neusopening in het midden zie je recht van voren.",
        }),
      ], "Twee oogkassen met de neusopening ertussen horen bij het vooraanzicht. Zoek altijd eerst zo'n vast herkenningspunt.", { hint: "Zoek per kaartje waar het gezicht zit." }),
      replyRight: "Dus ik begin met de oogkassen zoeken.", replyWrong: "Kunnen we de schedel ook van opzij bekijken?",
      remediation: {
        text: "Vergelijk het vooraanzicht met het zijaanzicht en zoek in beide de oogkassen. Ze wijzen steeds naar de voorkant. Tegenover het gezicht ligt het achterhoofd.",
        task: task("Bekijk de schedel eerst van voren en daarna een kwartslag gedraaid.", [
          hotspot("voor", "Tik op het bot vlak boven de twee oogkassen.", "schedel.voor", ["frontale"], { "*": "Zoek eerst de twee oogkassen. Het bot erboven is het voorhoofd." }),
          hotspot("achter", "Tik nu op het bot dat de achterkant van het hoofd vormt.", "schedel.links", ["occipitale"], {
            frontale: "Dit is het voorhoofd, vlak boven de oogkas. De achterkant ligt daar tegenover.", "parietale.L": "Dit bot vormt vooral de zij- en bovenkant. Ga verder naar achter en naar onder.",
            "*": "Zoek eerst de oogkas. Aan de andere kant van de schedel ligt het achterhoofd.",
          }),
        ], "Het [[achterhoofdsbeen|os occipitale]] ligt tegenover het gezicht."),
      },
      next: "a2",
    },
    {
      id: "a2", kind: "opdracht", buildingId: "skelet", objectiveId: "a2", title: "Het gemarkeerde bot", practiceLabel: "Schedelbot herkennen",
      scene: "Op het zijaanzicht heeft Alex één bot gekleurd. \"Welke is dit?\"",
      task: task("Bekijk het gemarkeerde bot op het zijaanzicht.", [
        choice("bot", "Kies de naam van het gemarkeerde bot.", { a: "[[Wandbeen|Os parietale]]", b: "[[Voorhoofdsbeen|Os frontale]]", c: "[[Slaapbeen|Os temporale]]", d: "[[Achterhoofdsbeen|Os occipitale]]" }, ["c"], {
          a: "Het wandbeen ligt hoger en vormt een groot deel van het schedeldak.", b: "Het voorhoofdsbeen ligt boven de oogkassen, aan de kant van het gezicht.", d: "Het achterhoofdsbeen ligt verder naar achter.",
        }),
      ], "Het slaapbeen ligt opzij en laag, rond de gehoorgang en achter de jukboog.", { mediaId: "schedel.links", highlight: ["temporale.L"], hint: "Let op de plaats ten opzichte van de gehoorgang." }),
      replyRight: "Vlak bij mijn oor dus.", replyWrong: "Deze ligt toch rond mijn oor?",
      remediation: {
        text: "Deel het zijaanzicht op rond het oor. Boven het oor en de slaap ligt het wandbeen, voor ligt het voorhoofdsbeen en achter het achterhoofdsbeen. Het slaapbeen ligt laag in het midden.",
        task: task("Gebruik die indeling voor een ander bot.", [
          hotspot("wand", "Tik op het [[wandbeen|os parietale]].", "schedel.rechts", ["parietale.R"], {
            "temporale.R": "Dit is het slaapbeen, rond de gehoorgang. Het gevraagde bot ligt erboven.", "*": "Zoek het grote bot aan de zij- en bovenkant van het schedeldak.",
          }),
        ], "Het wandbeen is het grote platte bot boven het slaapbeen."),
      },
      next: "a3",
    },
    {
      id: "a3", kind: "opdracht", buildingId: "brein", objectiveId: "a3", title: "Onder het schedeldak", practiceLabel: "Lagen en richting bepalen", critical: true,
      scene: "In de Hersenkoepel open je het model laag voor laag. Alex kijkt mee en wil daarna weten waar voor en achter zijn.",
      task: task("Open de lagen en oriënteer je op het beeld eronder.", [
        order("lagen", "Orden de lagen van buiten naar binnen.", { a: "Schedelbot", b: "Hersenen", c: "Huid van het hoofd", d: "Hersenvliezen" }, chain("c", "a", "d", "b"), {
          "c>a": "De huid ligt buiten het bot.", "a>d": "De hersenvliezen liggen binnen de schedel, tussen bot en hersenen.", "d>b": "De vliezen liggen om de hersenen heen. De hersenen liggen dus het diepst.",
        }),
        hotspot("richting", "Tik op de [[kleine hersenen|cerebellum]]. Ze liggen achterin, onder de grote hersenen.", "brein.schedel.open", ["b.cerebellum"], {
          ...each(["frontale", "maxilla.L", "mandibula", "os.zygomaticum.L", "ethmoidale"], "Dit is bot aan de kant van het gezicht. Zoek binnen de schedel, aan de andere kant."),
          ...each(sides(FRONTAL, "L"), "Dit deel ligt juist voorin, boven de oogkas."),
          "b.pons": "Dit is een deel van de hersenstam. Het gevraagde deel ligt er direct achter.", "*": "Zoek onder de achterkant van de grote hersenen, binnen het achterhoofdsbeen.",
        }, { critical: true }),
      ], "Van buiten naar binnen: huid, schedelbot, hersenvliezen, hersenen. De kleine hersenen liggen achter en onder, tegenover het gezicht.", { hint: "Zoek eerst het gezicht. Achter ligt daar tegenover." }),
      replyRight: "Nu zie ik waar het gezicht was gebleven.", replyWrong: "Is dit nou bot of zijn dit al de hersenen?",
      remediation: {
        text: "Bekijk een doorsnede. De schedel is een harde kom van bot. De hersenen vullen de ruimte daarbinnen en hebben windingen aan het oppervlak. Tussen bot en hersenen liggen de hersenvliezen.",
        task: task("Je kijkt vanaf het midden tegen een lege schedelhelft aan. De hersenen zijn weggehaald.", [
          classify("weefsel", "Verdeel de structuren.", { bot: "Bot van de schedel", hersen: "Hersenweefsel" }, {
            a: ["[[Voorhoofdsbeen|Os frontale]]", "bot"], b: ["[[Kleine hersenen|Cerebellum]]", "hersen"], c: ["[[Achterhoofdsbeen|Os occipitale]]", "bot"], d: ["[[Hersenstam|Truncus encephali]]", "hersen"],
          }, { a: "Dit bot vormt het voorhoofd.", b: "Dit deel hoort bij de hersenen en ligt in de schedel.", c: "Dit bot vormt de achterkant van de schedel.", d: "De hersenstam verbindt de grote hersenen met het ruggenmerg." }),
        ], "Botten vormen de schedel; grote hersenen, kleine hersenen en hersenstam liggen daarbinnen.", { mediaId: "schedel.helft.R" }),
      },
      next: "a4",
    },
    {
      id: "a4", kind: "opdracht", buildingId: "brein", objectiveId: "a4", title: "Een gekleurd gebied", practiceLabel: "Hersenkwab herkennen",
      scene: "Op Alex' beeld van de hersenen is een groot gebied gemarkeerd.",
      task: task("Bepaal welke hersenkwab is gemarkeerd.", [
        choice("kwab", "Kies de naam van de gemarkeerde kwab.", { a: "[[Slaapkwab|Lobus temporalis]]", b: "[[Achterhoofdskwab|Lobus occipitalis]]", c: "[[Wandkwab|Lobus parietalis]]", d: "[[Voorhoofdskwab|Lobus frontalis]]" }, ["d"], {
          a: "De slaapkwab ligt lager, onder de zijgroeve.", b: "De achterhoofdskwab ligt helemaal achteraan.", c: "De wandkwab ligt achter de centrale groeve. De markering ligt ervoor.",
        }),
      ], "De voorhoofdskwab ligt voor de centrale groeve en boven de zijgroeve.", { mediaId: "brein.links", highlight: sides(FRONTAL, "L"), hint: "Bepaal eerst waar het gezicht zou zitten." }),
      replyRight: "Die ligt dus achter mijn voorhoofd.", replyWrong: "Mijn voorhoofd zit toch aan deze kant?",
      remediation: {
        text: "Twee groeven helpen je. De centrale groeve scheidt de voorhoofdskwab van de wandkwab erachter. De zijgroeve loopt schuin van voor naar achter, met de slaapkwab eronder.",
        task: task("Gebruik de zijgroeve op dit beeld van de andere kant.", [
          hotspot("slaap", "Tik op een winding van de [[slaapkwab|lobus temporalis]].", "brein.rechts", sides(TEMPORAL, "R"), {
            ...each(sides(FRONTAL, "R"), "Dit ligt boven de zijgroeve, in de voorhoofdskwab. Zoek eronder."), "b.cerebellum": "Dit zijn de kleine hersenen. Blijf in de grote hersenen, direct onder de zijgroeve.", "*": "Zoek onder de zijgroeve, ter hoogte van de slaap.",
          }),
        ], "De slaapkwab ligt onder de zijgroeve, aan de binnenkant van het slaapbeen."),
      },
      next: "a5",
    },
    {
      id: "a5", kind: "opdracht", buildingId: "plein", objectiveId: "a5", title: "In gewone woorden", practiceLabel: "Bot en hersenen onderscheiden",
      scene: "Op het plein wil Alex het zelf kunnen navertellen aan een studiegenoot.",
      task: task("Help Alex met een korte uitleg in twee kaarten.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", {
          a: "Het slaapbeen is een deel van de schedel.", b: "Het slaapbeen en de slaapkwab zijn twee namen voor hetzelfde.", c: "Bot en hersenen raken elkaar rechtstreeks, zonder iets ertussen.", d: "De voorhoofdskwab is hersenweefsel en ligt achter het voorhoofdsbeen.",
        }, ["a", "d"], { b: "Het ene is bot, het andere hersenweefsel. De namen lijken op elkaar omdat ze bij elkaar in de buurt liggen.", c: "Tussen bot en hersenen liggen de hersenvliezen." }),
      ], "Een schedelbot is de buitenkant, een hersenkwab ligt daarbinnen. De namen lijken op elkaar door hun ligging.", { hint: "Eén kaart gaat over bot, de andere over hersenweefsel." }),
      replyRight: "Dat kan ik zo doorvertellen.", replyWrong: "Dus bot en kwab zijn toch niet hetzelfde?",
      remediation: {
        text: "Lees het laatste deel van de naam. \"Been\" wijst op bot, \"kwab\" op een deel van de grote hersenen. Het eerste deel zegt waar je zoekt.",
        task: task("Pas dit toe op vier andere namen.", [
          classify("namen", "Verdeel de namen.", { bot: "Bot", kwab: "Deel van de hersenen" }, {
            a: ["Wandkwab", "kwab"], b: ["Wandbeen", "bot"], c: ["Achterhoofdsbeen", "bot"], d: ["Achterhoofdskwab", "kwab"],
          }, { "*": "Let op het einde van de naam: been of kwab." }),
        ], "Been is bot en een kwab hoort bij de grote hersenen."),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Alex pakt de tekening in", scene: "Alex draait de doorsnede goed om, zwaait en loopt naar de tram." },
  ],
  summary: "De route begon bij het aanzicht en het slaapbeen. Daarna gingen de lagen open, met de kleine hersenen en de voorhoofdskwab. Het laatste onderdeel ging over het verschil tussen bot en hersenweefsel. Alex had geen klacht en er is geen diagnose gesteld.",
  alternative: "Je had ook met de hersenen kunnen beginnen en de schedel er daarna omheen kunnen zetten. De oriëntatie op het gezicht blijft dan de eerste stap.",
  sourceIds: ["bodyparts3d", "openstax-ap2e", "terminologia-anatomica"],
});
