import type { GraphStep } from "../types";
import { chain, choice, classify, each, hotspot, multi, order, sides, task, type Second } from "./build";

const HAMSTRINGS = ["m.biceps.femoris", "m.semitendinosus", "m.semimembranosus"];
const QUADRICEPS = ["m.rectus.femoris", "m.vastus.lateralis", "m.vastus.medialis", "m.vastus.intermedius"];
const ARM = ["humerus", "radius", "ulna", "scapula", "clavicula"];

const backErrors = {
  ...each(sides(HAMSTRINGS, "R"), "Dit is de goede groep, maar aan Sams rechterkant. In achteraanzicht staat links van Sam ook links in beeld."),
  ...each(["m.gluteus.maximus.L", "m.gluteus.medius.L"], "Dit is een bilspier. De gevraagde groep begint eronder en loopt door tot de knie."),
  ...each(["m.adductor.magnus.L", "m.gracilis.L"], "Deze spier hoort bij de binnenzijde van het bovenbeen. Ga verder naar het midden van de achterzijde."),
  "m.gastrocnemius.L": "Dit is een kuitspier. Die begint pas bij de knie.",
  "m.vastus.lateralis.L": "Deze spier hoort bij de voorzijde en is van achteren alleen aan de rand te zien.",
  "*": "Zoek eerst Sams linkerbovenbeen en kies dan een lange spier tussen bil en knieholte.",
};

/** Sam: de achterkant van het linkerbovenbeen, met buigen van de knie. */
export const samB: Second = {
  nodes: [
    {
      id: "s1", kind: "opdracht", buildingId: "skelet", objectiveId: "s1", title: "Een tekening op de rug gezien", practiceLabel: "Oriëntatie bepalen",
      scene: "In het onderwijscentrum legt Sam ook een tweede tekening op tafel. Hierop zie je het lichaam op de rug. \"In dezelfde les moet ik de achterkant van mijn linkerbovenbeen aanwijzen. Maar waar is links op dit blad?\"",
      task: task("Sam wil weten waar de linkerkant van het lichaam op deze tekening staat.", [
        choice("plaats", "Kies de uitleg die klopt.", {
          a: "Rechts in beeld, want op elke tekening van een lichaam zijn de zijden gespiegeld", b: "Dat verandert steeds met de plek waar jij gaat staan", c: "Links in beeld, want het lichaam kijkt dezelfde kant op als jij",
        }, ["c"], {
          a: "Spiegelen gebeurt alleen als het lichaam jou aankijkt. Hier zie je de rug.", b: "De zijde hoort bij het lichaam zelf. Jouw plek aan tafel verandert daar niets aan.",
        }),
      ], "Links en rechts horen bij de persoon zelf. In achteraanzicht staat Sams linkerkant ook links in beeld.", { context: "Op de tekening staat het lichaam in achteraanzicht: je kijkt tegen de rug aan.", hint: "Stel je voor dat je achter Sam in de rij staat." }),
      replyRight: "Dus nu staan jouw links en mijn links aan dezelfde kant.", replyWrong: "Als je achter me staat, waar zit mijn linkerhand dan?",
      remediation: {
        text: "Draai het lichaam in gedachten terug, zodat het gezicht naar je toe wijst. Nu zijn de zijden wel gespiegeld: Sams linkerkant staat rechts in beeld.",
        task: task("Oriënteer je opnieuw op het vooraanzicht.", [
          hotspot("arm", "Tik op een bot van Sams linkerarm of linkerschouder.", "skelet.voor", sides(ARM, "L"), {
            ...each(sides(ARM, "R"), "Het lichaam kijkt je nu aan. Sams linkerkant staat rechts in beeld."), "*": "Kies een bot tussen de schouder en de pols, aan Sams linkerkant.",
          }),
        ], "Van voren gezien zijn de zijden gespiegeld, van achteren gezien niet."),
      },
      next: "s2",
    },
    {
      id: "s2", kind: "opdracht", buildingId: "skelet", objectiveId: "s2", title: "Het bot van de andere kant", practiceLabel: "Zijde herkennen", critical: true,
      scene: "Sam staat met de rug naar je toe. \"Begin maar met het bot. Welke van de twee is het?\"",
      task: task("Wijs het bot van Sams linkerbovenbeen aan in het achteraanzicht.", [
        hotspot("bot", "Tik op het linker [[dijbeen|femur]] van Sam.", "skelet.achter", ["femur.L"], {
          "femur.R": "Dit is het goede bot, maar aan Sams rechterkant. Je kijkt tegen de rug aan, dus links van Sam staat links in beeld.",
          "*": "Het bovenbeen loopt van de heup tot de knie. Zoek het lange bot tussen die twee gewrichten.",
        }, { critical: true }),
      ], "In achteraanzicht staat het linker dijbeen links in beeld.", { hint: "Kijk eerst of je het gezicht of de rug ziet." }),
      replyRight: "En wat ligt er dan achter dat bot?", replyWrong: "Dus als ik me omdraai, wissel ik voor jou van kant?",
      remediation: {
        text: "Kijk eerst of je het gezicht of de rug ziet. Zie je de rug, dan staat links van Sam links in beeld. Het bovenbeen begint bij de heup en eindigt bij de knie.",
        task: task("Probeer het nog eens, nu van voren gezien.", [
          hotspot("bot", "Tik op Sams linker [[dijbeen|femur]] in dit vooraanzicht.", "benen.voor", ["femur.L"], {
            "femur.R": "Dit is rechts. Sam kijkt je aan, dus Sams linkerkant staat rechts in beeld.", "*": "Dit bot ligt buiten het bovenbeen. Zoek tussen heup en knie.",
          }),
        ], "Het bot en de zijde blijven gelijk. Alleen de plek in beeld verandert mee met het aanzicht."),
      },
      next: "s3",
    },
    {
      id: "s3", kind: "opdracht", buildingId: "spieren", objectiveId: "s3", title: "Tussen bil en knie", practiceLabel: "Spiergroep aanwijzen",
      scene: "In de Spierarena ligt hetzelfde been klaar met de spieren erop, van achteren gezien. Sam legt een hand op de achterkant van het linkerbovenbeen.",
      task: task("Zoek de spiergroep aan de achterzijde van Sams linkerbovenbeen.", [
        choice("houvast", "Welk herkenningspunt hoort bij de achterzijde van het been?", { a: "De knieholte", b: "De knieschijf", c: "De voorste rand van het scheenbeen" }, ["a"], {
          b: "De knieschijf voel je juist aan de voorzijde.", c: "Die rand voel je aan de voorzijde van het onderbeen, vlak onder de huid.",
        }),
        hotspot("groep", "Tik op een spier van de grote groep midden op de achterzijde van Sams linkerbovenbeen.", "spier.dij.achter", sides(HAMSTRINGS, "L"), backErrors),
      ], "Achter het dijbeen liggen de drie hamstrings. Hun pezen lopen aan beide kanten langs de knieholte.", { hint: "De groep bestaat uit drie lange spieren en loopt langs de knieholte." }),
      replyRight: "Die pezen voel ik als ik mijn been buig.", replyWrong: "Is dat niet mijn bil?",
      remediation: {
        text: "Vergelijk beide zijden. Aan de voorzijde komen de spieren samen bij de knieschijf. Aan de achterzijde begint de groep onder de bil en eindigt hij langs de knieholte.",
        task: task("Bekijk beide zijden van het linkerbovenbeen en kies opnieuw.", [
          hotspot("voor", "Tik op een spier van de grote groep aan de voorzijde van Sams linkerbovenbeen.", "spier.dij.voor", sides(QUADRICEPS, "L"), {
            ...each(sides(QUADRICEPS, "R"), "Sam kijkt je hier aan. Sams linkerkant staat rechts in beeld."), "*": "Zoek de grote groep die naar de knieschijf loopt.",
          }),
          hotspot("achter", "Tik nu op een spier midden op de achterzijde van Sams linkerbovenbeen.", "spier.been.achter", sides(HAMSTRINGS, "L"), backErrors),
        ], "De voorste groep loopt naar de knieschijf, de achterste langs de knieholte."),
      },
      next: "s4",
    },
    {
      id: "s4", kind: "opdracht", buildingId: "spieren", objectiveId: "s4", title: "De achterkant aan het werk", practiceLabel: "Beweging koppelen",
      scene: "\"Bij deze oefening moeten we de knie buigen,\" vertelt Sam. Je laat drie bewegingen zien, zodat Sam de juiste kan nadoen.",
      task: task("Koppel het gevraagde buigen van de knie aan een beweging.", [
        choice("beweging", "Kies de beweging die bij het buigen van de knie hoort.", { a: "Beweging A", b: "Beweging B", c: "Beweging C" }, ["b"], {
          a: "Hier wordt de hoek tussen boven- en onderbeen juist groter. Dat is strekken van de knie.", c: "De knie blijft hier recht. Deze beweging vindt plaats in de heup.",
        }),
      ], "Bij buigen wordt de hoek tussen boven- en onderbeen kleiner. De hamstrings trekken daarbij aan het onderbeen, achter de knie langs.", {
        hint: "Let alleen op de hoek tussen bovenbeen en onderbeen.", motions: [
          { optionId: "a", hip: [80, 80], knee: [80, 0], description: "Sam zit. Het bovenbeen blijft liggen en de voet gaat van onder de knie naar voren omhoog." },
          { optionId: "b", hip: [0, 0], knee: [0, 100], description: "Sam staat. Het bovenbeen blijft omlaag wijzen en de hiel gaat van de vloer naar de bil." },
          { optionId: "c", hip: [0, -20], knee: [0, 0], description: "Sam staat. Het hele been gaat als één recht geheel een stukje naar achteren." },
        ],
      }),
      replyRight: "Dan voel ik de achterkant van mijn been aanspannen.", replyWrong: "In de les kwam mijn voet op een andere plek uit.",
      remediation: {
        text: "Volg de hoek in de knie. Een recht been heeft een hoek van 180 graden. Komt de hiel dichter bij de bil, dan wordt de hoek kleiner en buigt de knie. Beweegt het hele been mee, dan zegt dat iets over de heup.",
        task: task("Vergelijk drie bewegingen en let alleen op de kniehoek.", [
          choice("hoek", "Bij welke beweging wordt de kniehoek kleiner?", { a: "Beweging A", b: "Beweging B", c: "Beweging C" }, ["c"], {
            a: "Het been blijft recht. De hoek in de knie verandert niet, alleen die in de heup.", b: "Hier komt het been dichter bij 180 graden. De hoek wordt groter, dus de knie strekt.",
          }),
        ], "Bij beweging C gaan bovenbeen en hiel naar elkaar toe. De kniehoek wordt kleiner, ook al beweegt de heup mee.", { motions: [
          { optionId: "a", hip: [0, 45], knee: [0, 0], description: "Sam staat. Het hele been zwaait als één recht geheel naar voren." },
          { optionId: "b", hip: [0, 0], knee: [90, 0], description: "Sam staat. De hiel begint hoog achter het lichaam en de voet zakt naar de vloer." },
          { optionId: "c", hip: [0, 80], knee: [0, 100], description: "Sam staat. Het bovenbeen gaat naar voren omhoog en de voet blijft onder de bil hangen." },
        ] }),
      },
      next: "zijpad",
    },
    {
      id: "zijpad", kind: "gesprek", buildingId: "spieren", title: "Het andere been",
      scene: "Sam draait zich half om en kijkt naar beide benen op het beeld. \"Zullen we het rechterbeen er nog naast houden? Of gaan we door?\" Dit uitstapje telt niet mee voor je resultaat.",
      choices: [{ id: "a", label: "Samen het rechterbeen vergelijken", next: "vergelijken", reply: "Fijn, dan zie ik het verschil." }, { id: "b", label: "Doorgaan naar het plein", next: "s5", reply: "Goed, dan vatten we het samen." }],
    },
    {
      id: "vergelijken", kind: "gesprek", buildingId: "spieren", title: "Rechts naast links",
      scene: "Sams rechterbeen heeft dezelfde spieren, gespiegeld ten opzichte van het midden van het lichaam. In dit achteraanzicht staat het rechts in beeld. Sam legt een hand op het rechterbovenbeen.",
      choices: [{ id: "a", label: "Bevestig dat dit Sams rechterkant is", next: "s5", reply: "Rechts van mij, en nu ook rechts in beeld." }, { id: "b", label: "Laat Sam de zijde zelf benoemen", next: "s5", reply: "Dit is mijn rechterbeen, want ik ga uit van mezelf." }],
    },
    {
      id: "s5", kind: "opdracht", buildingId: "plein", objectiveId: "s5", title: "Een tweede notitie", practiceLabel: "Bot en spier uitleggen",
      scene: "Op het plein slaat Sam een nieuwe bladzijde open. \"Wat schrijf ik op over de achterkant?\"",
      task: task("Geef Sam een korte uitleg met twee kaarten.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", {
          a: "Links is jouw linkerkant, van voren en van achteren.", b: "In een achteraanzicht staat jouw linkerkant rechts in beeld.", c: "De hamstrings liggen achter het dijbeen en buigen de knie.", d: "De hamstrings zijn het bot aan de achterkant.",
        }, ["a", "c"], {
          b: "Dat geldt voor een vooraanzicht. Van achteren gezien staat links ook links in beeld.", d: "Sam vraagt: \"Maar dat waren toch spieren?\" Het bot is het dijbeen, de hamstrings liggen erachter.",
        }),
      ], "De zijde hoort bij Sam. Het [[dijbeen|femur]] is het bot en de hamstrings liggen erachter.", { hint: "Eén kaart gaat over de zijde, de andere over de spieren." }),
      replyRight: "Nu heb ik de voorkant en de achterkant. Dank je wel.", replyWrong: "Wat was nou voor en wat was achter?",
      remediation: {
        text: "Gebruik de knie als houvast. De knieschijf hoort bij de voorzijde, de knieholte bij de achterzijde. De spieren die ernaartoe lopen, liggen aan dezelfde zijde.",
        task: task("Verdeel wat je hebt gezien over de twee zijden van het been.", [
          classify("zijden", "Leg elk onderdeel bij de goede zijde.", { voor: "Voorzijde", achter: "Achterzijde" }, {
            a: ["Knieholte", "achter"], b: ["[[Vierhoofdige bovenbeenspier|Musculus quadriceps femoris]]", "voor"], c: ["Knieschijf", "voor"], d: ["Hamstrings", "achter"],
          }, { a: "De knieholte ligt tegenover de knieschijf.", b: "Deze groep loopt naar de knieschijf.", c: "De knieschijf voel je als je op je knieën zit.", d: "Deze pezen voel je langs de knieholte." }),
        ], "Knieschijf en vierhoofdige bovenbeenspier liggen voor, knieholte en hamstrings achter."),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Sam stapt weer op de tram", scene: "Sam wijst nog één keer de achterkant van het linkerbovenbeen aan en stapt in. De uitleg ligt klaar voor de sportles." },
  ],
  summary: "In deze versie kijk je tegen Sams rug aan. De opdrachten gaan over de zijde in een achteraanzicht, het bot van het andere bovenbeen, de spiergroep aan de achterzijde en een beweging van de knie. Sam heeft geen klacht en er wordt geen diagnose gesteld.",
  alternative: "Je had ook eerst de knieholte kunnen zoeken en van daaruit omhoog kunnen gaan. De zijde bepaal je daarna vanuit Sam.",
};

const PARIETAL = ["b.gyrus.postcentralis", "b.gyrus.supramarginalis", "b.gyrus.angularis", "b.lobulus.parietalis.superior"];
const FRONTAL = ["b.gyrus.frontalis.superior", "b.gyrus.frontalis.medius", "b.gyrus.frontalis.inferior", "b.gyrus.precentralis"];
const TEMPORAL = ["b.gyrus.temporalis.superior", "b.gyrus.temporalis.medius", "b.gyrus.temporalis.inferior"];

/** Alex: andere aanzichten, de rechterkant van het hoofd en de lagen tussen bot en hersenen. */
export const alexB: Second = {
  nodes: [
    {
      id: "a1", kind: "opdracht", buildingId: "skelet", objectiveId: "a1", title: "Kaartjes zonder bijschrift", practiceLabel: "Aanzicht bepalen",
      scene: "Alex heeft nog een setje kaartjes met beschrijvingen van een schedel. Ook hier ontbreekt het aanzicht.",
      task: task("Bepaal bij elke beschrijving vanaf welke kant je naar de schedel kijkt.", [
        classify("aanzicht", "Leg elke beschrijving bij het goede aanzicht.", { onder: "Van onderen", voor: "Vooraanzicht", zij: "Zijaanzicht" }, {
          a: ["Een groot rond gat in het bot, met het harde gehemelte ervoor.", "onder"], b: ["De neusopening in het midden, met links en rechts een jukbeen.", "voor"], c: ["Eén gehoorgang, met vlak ervoor het kaakgewricht.", "zij"],
        }, {
          a: "Door dit gat loopt de overgang van hersenstam naar ruggenmerg. Het ligt in de bodem van de schedel.", b: "Twee jukbeenderen naast een neusopening zie je recht van voren.", c: "De gehoorgang ligt aan de zijkant van het hoofd.",
        }),
      ], "De neusopening met aan weerszijden een jukbeen hoort bij het vooraanzicht. Het achterhoofdsgat zie je alleen van onderen.", { hint: "Zoek per kaartje welke kant van het hoofd erin voorkomt." }),
      replyRight: "Dus elk aanzicht heeft zijn eigen houvast.", replyWrong: "Waar zit het gezicht dan op dat kaartje?",
      remediation: {
        text: "Zoek eerst het gezicht: neus, jukbeenderen en kaken. Zie je beide helften ervan, dan kijk je van voren. Zie je er één, dan kijk je van opzij.",
        task: task("Bekijk de schedel eerst van voren en daarna van rechts.", [
          hotspot("kaak", "Tik op de onderkaak.", "schedel.voor", ["mandibula"], { "*": "De onderkaak is het onderste bot van het gezicht." }),
          hotspot("voorhoofd", "Tik nu op het bot van het voorhoofd.", "schedel.rechts", ["frontale"], { occipitale: "Dit is de achterkant van het hoofd. Het gezicht wijst naar de andere kant.", "*": "Zoek de oogkas. Het voorhoofd ligt er direct boven." }),
        ], "Onderkaak en voorhoofd horen allebei bij de gezichtskant. Zo zie je ook van opzij wat voor is."),
      },
      next: "a2",
    },
    {
      id: "a2", kind: "opdracht", buildingId: "skelet", objectiveId: "a2", title: "Het bot onder het oog", practiceLabel: "Schedelbot herkennen",
      scene: "Alex heeft het hoofd nu van rechts bekeken en weer één bot gekleurd. \"En deze?\"",
      task: task("Bekijk het gemarkeerde bot op het zijaanzicht.", [
        choice("bot", "Kies de naam van het gemarkeerde bot.", { a: "[[Jukbeen|Os zygomaticum]]", b: "[[Bovenkaak|Maxilla]]", c: "[[Slaapbeen|Os temporale]]", d: "[[Neusbeen|Os nasale]]" }, ["a"], {
          b: "De bovenkaak draagt de boventanden en ligt meer naar het midden.", c: "Het slaapbeen ligt verder naar achter, rond de gehoorgang.", d: "Het neusbeen is klein en ligt boven in de neusrug.",
        }),
      ], "Het jukbeen vormt de wang en de buitenste onderrand van de oogkas.", { mediaId: "schedel.rechts", highlight: ["os.zygomaticum.R"], hint: "Voel aan je eigen gezicht, schuin onder je oog." }),
      replyRight: "Mijn wang dus.", replyWrong: "Dit voel ik toch schuin onder mijn oog?",
      remediation: {
        text: "Loop rond de oogkas. Erboven ligt het voorhoofdsbeen, schuin eronder aan de buitenkant het jukbeen en aan de neuskant de bovenkaak.",
        task: task("Gebruik die indeling voor een ander bot.", [
          hotspot("boven", "Tik op de [[bovenkaak|maxilla]].", "schedel.links", ["maxilla.L"], { "os.zygomaticum.L": "Dit is het jukbeen. De bovenkaak ligt verder naar het midden en naar onder.", mandibula: "Dit is de onderkaak. Zoek het bot erboven.", "*": "Zoek onder de oogkas, boven de mondopening." }),
        ], "De bovenkaak ligt tussen oogkas, neus en mond."),
      },
      next: "a3",
    },
    {
      id: "a3", kind: "opdracht", buildingId: "brein", objectiveId: "a3", title: "Tussen bot en hersenen", practiceLabel: "Lagen en richting bepalen", critical: true,
      scene: "In de Hersenkoepel open je het model opnieuw. Alex wijst op de dunne laagjes onder het bot. \"In mijn boek staan daar drie vliezen.\"",
      task: task("Orden de lagen en oriënteer je op het beeld eronder.", [
        order("lagen", "Orden de lagen van buiten naar binnen.", { a: "[[Zachte hersenvlies|Pia mater]]", b: "Schedelbot", c: "[[Spinnenwebvlies|Arachnoidea mater]]", d: "[[Harde hersenvlies|Dura mater]]" }, chain("b", "d", "c", "a"), {
          "b>d": "Het harde hersenvlies ligt direct onder het schedelbot.", "d>c": "Het harde vlies is het buitenste van de drie. Het spinnenwebvlies ligt eronder.", "c>a": "Het zachte hersenvlies ligt tegen het hersenoppervlak aan en is dus het binnenste vlies.",
        }),
        hotspot("richting", "Tik op een deel van de [[hersenstam|truncus encephali]]. Die ligt onder de grote hersenen, vóór de kleine hersenen.", "brein.schedel.open", ["b.pons", "b.medulla.oblongata"], {
          "b.cerebellum": "Dit zijn de kleine hersenen. De hersenstam ligt er direct voor.", occipitale: "Dit is bot aan de achterkant. Zoek binnen de schedel, meer naar het midden.",
          ...each(sides([...FRONTAL, ...PARIETAL, ...TEMPORAL, "b.lobus.occipitalis"], "L"), "Dit hoort bij de grote hersenen. Zoek eronder."),
          "*": "Zoek onder de grote hersenen en vóór de kleine hersenen.",
        }, { critical: true }),
      ], "Van buiten naar binnen: schedelbot, harde hersenvlies, spinnenwebvlies en zachte hersenvlies. De hersenstam ligt onder de grote hersenen en vóór de kleine hersenen.", { hint: "Het zachte vlies volgt de windingen van de hersenen." }),
      replyRight: "En zo loopt het door naar mijn rug.", replyWrong: "Is dat nou een vlies of al hersenweefsel?",
      remediation: {
        text: "Loop van buiten naar binnen. Eerst voel je hard bot. Daaronder liggen drie vliezen. Pas daarbinnen begint het hersenweefsel, met de hersenstam onderaan.",
        task: task("Verdeel de structuren over de drie soorten.", [
          classify("weefsel", "Leg elke structuur bij de goede soort.", { bot: "Bot", vlies: "Hersenvlies", hersen: "Hersenweefsel" }, {
            a: ["[[Brug|Pons]]", "hersen"], b: ["[[Wiggenbeen|Os sphenoidale]]", "bot"], c: ["[[Spinnenwebvlies|Arachnoidea mater]]", "vlies"], d: ["[[Verlengde merg|Medulla oblongata]]", "hersen"],
          }, { a: "De brug is een deel van de hersenstam.", b: "Een naam op -been wijst op bot.", c: "Dit ligt tussen het harde en het zachte vlies.", d: "Dit onderste deel van de hersenstam gaat over in het ruggenmerg." }),
        ], "Brug en verlengde merg horen bij de hersenstam, het wiggenbeen bij de schedel."),
      },
      next: "a4",
    },
    {
      id: "a4", kind: "opdracht", buildingId: "brein", objectiveId: "a4", title: "De andere kant van het beeld", practiceLabel: "Hersenkwab herkennen",
      scene: "Alex draait het beeld van de hersenen om en markeert een ander gebied.",
      task: task("Bepaal welke hersenkwab is gemarkeerd.", [
        choice("kwab", "Kies de naam van de gemarkeerde kwab.", { a: "[[Voorhoofdskwab|Lobus frontalis]]", b: "[[Achterhoofdskwab|Lobus occipitalis]]", c: "[[Slaapkwab|Lobus temporalis]]", d: "[[Wandkwab|Lobus parietalis]]" }, ["b"], {
          a: "De voorhoofdskwab ligt aan de kant van het gezicht. Op dit beeld wijst dat naar rechts.", c: "De slaapkwab ligt lager en meer naar voren, onder de zijgroeve.", d: "De wandkwab ligt hoger, direct achter de centrale groeve.",
        }),
      ], "De achterhoofdskwab ligt helemaal achteraan, boven de kleine hersenen.", { mediaId: "brein.rechts", highlight: ["b.lobus.occipitalis.R"], hint: "Bepaal eerst naar welke kant het gezicht wijst." }),
      replyRight: "Boven mijn nek dus.", replyWrong: "Mijn gezicht wijst hier toch de andere kant op?",
      remediation: {
        text: "Bepaal eerst waar voor is. De kleine hersenen liggen achter en onder. Daarboven ligt de achterhoofdskwab, en daar weer boven en voor de wandkwab.",
        task: task("Gebruik de centrale groeve op dit beeld van de andere kant.", [
          hotspot("wand", "Tik op een winding van de [[wandkwab|lobus parietalis]].", "brein.links", sides(PARIETAL, "L"), {
            ...each(sides(FRONTAL, "L"), "Dit ligt voor de centrale groeve, in de voorhoofdskwab. Zoek erachter."), ...each(sides(TEMPORAL, "L"), "Dit ligt in de slaapkwab. Zoek hoger."),
            "b.lobus.occipitalis.L": "Dit is de achterhoofdskwab. De wandkwab ligt ervoor.", "*": "Zoek boven in de hersenen, achter de centrale groeve.",
          }),
        ], "De wandkwab ligt tussen de centrale groeve en de achterhoofdskwab."),
      },
      next: "a5",
    },
    {
      id: "a5", kind: "opdracht", buildingId: "plein", objectiveId: "a5", title: "Uitleg voor een studiegenoot", practiceLabel: "Bot en hersenen onderscheiden",
      scene: "Op het plein belt een studiegenoot van Alex met dezelfde vraag.",
      task: task("Help Alex met een korte uitleg in twee kaarten.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", {
          a: "Een hersenkwab is een stuk van het schedelbot.", b: "Het achterhoofdsbeen is bot, de achterhoofdskwab ligt daarbinnen.", c: "Tussen schedelbot en hersenen liggen drie vliezen.", d: "De hersenstam ligt boven op de grote hersenen.",
        }, ["b", "c"], { a: "Een kwab is hersenweefsel. Het bot eromheen heet been.", d: "De hersenstam ligt er juist onder en gaat over in het ruggenmerg." }),
      ], "Bot, vliezen en hersenen zijn drie verschillende lagen. Namen lijken op elkaar als ze bij elkaar in de buurt liggen.", { hint: "Eén kaart vergelijkt twee namen, de andere gaat over de laag ertussen." }),
      replyRight: "Zo kan mijn studiegenoot het ook weer uitleggen.", replyWrong: "Dus wat is nou het harde deel?",
      remediation: {
        text: "Het einde van de naam zegt welk weefsel het is: been of kwab. Het begin zegt waar je moet zoeken.",
        task: task("Pas dit toe op vier namen.", [
          classify("namen", "Verdeel de namen.", { bot: "Bot", kwab: "Deel van de hersenen" }, { a: ["Slaapbeen", "bot"], b: ["Voorhoofdskwab", "kwab"], c: ["Slaapkwab", "kwab"], d: ["Voorhoofdsbeen", "bot"] }, { "*": "Let op het einde van de naam: been of kwab." }),
        ], "Been is bot en een kwab hoort bij de grote hersenen."),
      },
      next: "einde",
    },
  ],
  summary: "In deze versie bekijkt Alex het hoofd vanuit andere richtingen. De opdrachten gaan over de aanzichten van de schedel, een ander schedelbot, de vliezen onder het bot, de hersenstam en een andere hersenkwab. Alex heeft geen klacht en er wordt geen diagnose gesteld.",
  alternative: "Je had ook met de hersenstam kunnen beginnen. Die geeft meteen aan wat onder is, waarna je voor en achter bepaalt.",
};

const anklePartners: GraphStep = {
  id: "partners", kind: "graph", prompt: "Verbind de botten die in het bovenste spronggewricht tegen elkaar aan bewegen.", directed: false,
  nodes: [{ id: "a", label: "[[Hielbeen|Calcaneus]]" }, { id: "b", label: "[[Kuitbeen|Fibula]]" }, { id: "c", label: "[[Sprongbeen|Talus]]" }, { id: "d", label: "[[Scheenbeen|Tibia]]" }],
  accepted: [[["b", "c"], ["c", "d"]]],
  errors: {
    "a>b": "Het hielbeen en het kuitbeen vormen samen geen gewricht.", "a>c": "Deze twee bewegen wel tegen elkaar, maar in het onderste spronggewricht.", "a>d": "Het hielbeen ligt niet tegen het scheenbeen aan. Er zit een bot tussen.",
    "b>d": "Deze twee vormen samen de vork en zitten met banden aan elkaar vast.", "mist:b>c": "Aan de buitenkant van de enkel doet nog een bot mee.", "mist:c>d": "Het bot dat het lichaamsgewicht op de voet overbrengt, ontbreekt nog.",
  },
};

/** Noor: de linkerknie, wat de enkel meedoet en de onderdelen die een knie stabiel houden. */
export const noorB: Second = {
  nodes: [
    {
      id: "n1", kind: "opdracht", buildingId: "skelet", objectiveId: "n1", title: "Voor en opzij", practiceLabel: "Botten rond de knie",
      scene: "Noor legt haar hand op haar linkerknie en voelt een los schijfje en een knobbel aan de buitenkant. \"Wat voel ik hier?\"",
      task: task("Wijs aan wat Noor aan haar linkerknie voelt.", [
        hotspot("schijf", "Tik op het schijfje aan de voorkant van Noors linkerknie.", "knieen.voor", ["patella.L"], { "patella.R": "Het juiste bot, maar aan Noors rechterkant. In vooraanzicht staat haar linkerkant rechts in beeld.", "*": "Zoek het kleine ronde bot midden voor de knie, aan Noors linkerkant." }),
        hotspot("knobbel", "Tik op het bot waarvan je de kop onder de knie aan de buitenkant voelt.", "knie.zij.L", ["fibula.L"], { "tibia.L": "Dit bot draagt het gewicht. Het gevraagde bot is dunner en ligt meer naar buiten.", "femur.L": "Dit bot ligt boven de knie.", "*": "Zoek onder de knie het dunste bot." }),
      ], "Het schijfje is de [[knieschijf|patella]]. De knobbel aan de buitenkant is de kop van het [[kuitbeen|fibula]].", { hint: "Bepaal eerst welke knie de linker van Noor is." }),
      replyRight: "Dat schijfje kan ik zelfs een beetje schuiven.", replyWrong: "Mijn linkerknie, en dan aan de buitenkant toch?",
      remediation: {
        text: "Rond de knie liggen vier botten. Boven ligt het dijbeen, onder het dikke scheenbeen. Het dunne kuitbeen ligt aan de buitenkant, de knieschijf aan de voorkant.",
        task: task("Bekijk Noors linkerbeen nu van achteren.", [
          hotspot("dik", "Tik op het dikke bot onder haar linkerknie.", "benen.achter", ["tibia.L"], { "tibia.R": "Dit is rechts. Van achteren gezien staat links van Noor links in beeld.", "fibula.L": "Dit is juist het dunne bot aan de buitenkant.", "*": "Zoek onder de linkerknie het dikste bot." }),
        ], "Het scheenbeen is het dikke bot, het kuitbeen ligt er aan de buitenkant naast."),
      },
      next: "n2",
    },
    {
      id: "n2", kind: "opdracht", buildingId: "gewricht", objectiveId: "n2", title: "De enkel doet mee", practiceLabel: "Gewrichtspartners",
      scene: "Noor hurkt en merkt dat haar enkel net zo hard meebeweegt als haar knie. In het Gewrichtspaviljoen liggen vier botten rond de enkel klaar.",
      task: task("Het gaat alleen om het bovenste spronggewricht, waarmee je de voet op en neer beweegt.", [anklePartners],
        "Scheenbeen en kuitbeen vormen samen een vork. Het sprongbeen beweegt daartussen.", { hint: "Twee botten uit het onderbeen omvatten samen één bot van de voet." }),
      replyRight: "Dus hier doet dat dunne bot wel mee.", replyWrong: "Zit mijn hiel daar dan ook aan vast?",
      remediation: {
        text: "Volg het onderbeen naar beneden. De enkelknobbels zijn de uiteinden van scheenbeen en kuitbeen. Ze omvatten samen het sprongbeen. Het hielbeen ligt daar weer onder.",
        task: task("Noor trekt haar tenen naar zich toe.", [
          choice("vork", "Welk bot beweegt tussen de twee enkelknobbels?", { a: "Het hielbeen", b: "De knieschijf", c: "Het sprongbeen" }, ["c"], { a: "Het hielbeen ligt een verdieping lager.", b: "Die hoort bij de knie." }),
        ], "Het sprongbeen past tussen de binnenste en buitenste enkelknobbel."),
      },
      next: "n3",
    },
    {
      id: "n3", kind: "opdracht", buildingId: "gewricht", objectiveId: "n3", title: "Van stoel naar trap", practiceLabel: "Buigen en strekken",
      scene: "Noor probeert een paar gewone bewegingen uit. Niet bij elke beweging doet haar knie mee.",
      task: task("Kijk per beweging alleen naar de hoek in de knie.", [
        classify("richting", "Verdeel de bewegingen.", { buigen: "Knie [[buigt|in flexie]]", strekken: "Knie [[strekt|in extensie]]", gelijk: "Kniehoek blijft gelijk" }, {
          a: ["Met een recht been naar voren zwaaien", "gelijk"], b: ["Op een stoel gaan zitten", "buigen"], c: ["Je met het voorste been op een traptree omhoogduwen", "strekken"], d: ["Zittend je hiel onder de stoel trekken", "buigen"],
        }, { a: "Het been blijft recht. De beweging zit in de heup.", b: "Je bovenbeen kantelt en je onderbeen blijft staan. De hoek wordt kleiner.", c: "Het voorste been begint gebogen en eindigt bijna recht.", d: "De hiel gaat naar achteren, dus de hoek wordt kleiner." }),
      ], "Een beweging van het hele been zegt nog niets over de knie. Alleen de hoek tussen boven- en onderbeen telt.", { hint: "Bij één beweging doet de knie niet mee." }),
      replyRight: "Zwaaien komt dus uit mijn heup.", replyWrong: "Mijn hele been beweegt, dan doet mijn knie toch ook mee?",
      remediation: {
        text: "Bekijk eerst het begin en dan het eind van de beweging. Is het been aan het eind rechter dan in het begin, dan is de knie gestrekt. Is de hoek hetzelfde, dan bewoog een ander gewricht.",
        task: task("Noor zakt met haar rug langs een muur naar beneden, tot haar bovenbenen vlak liggen.", [
          choice("muur", "Wat doen haar knieën tijdens het zakken?", { a: "Ze strekken", b: "Ze buigen", c: "De hoek blijft gelijk" }, ["b"], { a: "Strekken gebeurt pas als ze weer omhoogkomt.", c: "Haar benen beginnen recht en eindigen met een hoek." }),
        ], "Bij het zakken wordt de kniehoek kleiner: de knieën buigen."),
      },
      next: "n4",
    },
    {
      id: "n4", kind: "opdracht", buildingId: "gewricht", objectiveId: "n4", title: "Wat houdt de knie bij elkaar?", practiceLabel: "Bouw van de knie",
      scene: "\"En waarom klapt mijn knie niet opzij?\" vraagt Noor. Je haalt nog een paar onderdelen tevoorschijn.",
      task: task("Koppel elk onderdeel van de knie aan zijn belangrijkste taak.", [
        classify("taken", "Leg elk onderdeel bij een taak.", { zij: "Zijwaarts knikken afremmen", om: "De gewrichtsruimte omsluiten", maak: "Gewrichtsvloeistof maken", kracht: "De trekkracht van de voorste bovenbeenspier beter overbrengen" }, {
          a: ["[[Synoviaal membraan|Membrana synovialis]]", "maak"], b: ["[[Knieschijf|Patella]]", "kracht"], c: ["[[Zijbanden|Ligamenta collateralia]]", "zij"], d: ["[[Vezelig kapsel|Membrana fibrosa]]", "om"],
        }, { a: "Dit is de binnenste, dunne laag van het gewrichtskapsel.", b: "Dit bot ligt in de pees en houdt die op afstand van het gewricht.", c: "Deze banden lopen aan de binnen- en buitenkant van de knie.", d: "Dit is de stevige buitenste laag rond het gewricht." }),
      ], "Zijbanden remmen zijwaarts knikken, het kapsel omsluit het gewricht, de binnenste laag daarvan maakt vloeistof en de knieschijf vergroot het effect van de spier.", { hint: "Kijk bij de banden naar de plek waar ze liggen." }),
      replyRight: "Dus aan de zijkanten zit een soort steun.", replyWrong: "Welk onderdeel zit er dan aan de zijkant?",
      remediation: {
        text: "De plek verraadt vaak de taak. Een band aan de zijkant houdt zijwaartse beweging tegen. Een laag rondom sluit af. Een bot in een pees geeft een spier meer hefboom.",
        task: task("In een model duwt iemand het onderbeen naar buiten, terwijl het bovenbeen vastgehouden wordt. De binnenkant van de knie wil daardoor openen.", [
          choice("band", "Welk onderdeel houdt dat het meest tegen?", { a: "De band aan de binnenkant", b: "De band aan de buitenkant", c: "De gewrichtsvloeistof" }, ["a"], { b: "De buitenkant wordt hier juist samengedrukt. Die band staat niet strak.", c: "Vloeistof smeert, maar houdt niets tegen." }),
        ], "Een band houdt tegen waar het gewricht wil openen. Hier is dat de binnenkant."),
      },
      next: "n5",
    },
    {
      id: "n5", kind: "opdracht", buildingId: "plein", objectiveId: "n5", title: "Nog één keer voordoen", practiceLabel: "Kniegewricht uitleggen",
      scene: "Noor gaat op een bankje zitten en strekt haar been. Ze wil kunnen vertellen wat er gebeurt.",
      task: task("Geef Noor een korte uitleg met twee kaarten.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "Je zijbanden trekken je knie recht.", b: "Als je knie strekt, wordt de hoek tussen boven- en onderbeen groter.", c: "Bij elke zwaai van je been buigt je knie.", d: "Banden remmen ongewenste beweging, spieren zorgen voor de beweging zelf." }, ["b", "d"],
          { a: "Banden trekken niet actief. Dat doen spieren.", c: "Zwaaien met een recht been gebeurt in de heup." }),
      ], "Spieren bewegen de knie, banden sturen en remmen. De hoek laat zien of je buigt of strekt.", { hint: "Eén kaart gaat over de hoek, de andere over spieren en banden." }),
      replyRight: "Dus trekken doen de spieren, tegenhouden de banden.", replyWrong: "Wat zorgt er nu voor dat mijn been omhoogkomt?",
      remediation: {
        text: "Vraag je af of een onderdeel uit zichzelf korter kan worden. Een spier kan dat. Een band en een kapsel zijn stevig, maar trekken niet actief samen.",
        task: task("Verdeel de onderdelen rond de knie.", [
          classify("soort", "Wat doet elk onderdeel vooral?", { actief: "Actief bewegen", passief: "Tegenhouden of omsluiten" }, { a: ["Kruisbanden", "passief"], b: ["Vierhoofdige bovenbeenspier", "actief"], c: ["Vezelig kapsel", "passief"], d: ["Hamstrings", "actief"] }, { a: "Dit zijn banden.", b: "Dit is een spier die de knie strekt.", c: "Dit is een stevige laag bindweefsel.", d: "Dit zijn spieren die de knie buigen." }),
        ], "Spieren trekken actief samen. Banden en kapsel houden het gewricht bij elkaar."),
      },
      next: "einde",
    },
  ],
  summary: "In deze versie gaat het om Noors linkerknie en om wat de enkel meedoet. De opdrachten gaan over de botten die je zelf kunt voelen, de partners in een ander gewricht, bewegingen waarbij de knie wel of niet meedoet en de onderdelen die de knie steun geven. Noor heeft geen klacht en er wordt geen diagnose gesteld.",
  alternative: "Je had ook bij de enkel kunnen beginnen en daarna omhoog kunnen gaan naar de knie.",
};

/** Dani: dezelfde les, nu vanaf de rug en aan de linkerkant. */
export const daniB: Second = {
  nodes: [
    {
      id: "d1", kind: "opdracht", buildingId: "skelet", objectiveId: "d1", title: "Tellen op de rug", practiceLabel: "Ribben tellen",
      scene: "Dani draait zich om. De docent tikte ook op de rug, links op de tiende rib.",
      task: task("Je kijkt nu tegen Dani's rug aan. Aan de rugzijde zijn alle twaalf ribben te volgen tot de wervelkolom.", [
        hotspot("rib", "Tik op Dani's tiende rib aan de linkerkant.", "borstkas.achter", ["rib.10.L"], {
          "rib.10.R": "Goed geteld, maar dit is Dani's rechterkant. Van achteren gezien staat links van Dani links in beeld.", "rib.9.L": "Dit is de negende rib. Je zit er één te hoog.", "rib.11.L": "Dit is de elfde rib. Je zit er één te laag.", "*": "Tel vanaf de onderste rib omhoog: dat is nummer twaalf, een korte rib.",
        }),
      ], "De onderste rib is de twaalfde. Van onderaf tel je dus twaalf, elf, tien.", { hint: "Hier kun je sneller van onderaf tellen." }),
      replyRight: "Ja, daar zat zijn vinger.", replyWrong: "Tel je nou van boven of van onder?",
      remediation: {
        text: "Je mag van boven of van onder tellen. De bovenste rib is nummer één, de onderste nummer twaalf. Bepaal daarna de zijde: je ziet de rug, dus links van Dani staat links in beeld.",
        task: task("Oefen met een rib hogerop.", [
          hotspot("rib", "Tik op Dani's vijfde rib aan de rechterkant.", "borstkas.achter", ["rib.5.R"], { "rib.5.L": "Dit is Dani's linkerkant.", "*": "Tel vanaf de bovenste rib: die is nummer één." }),
        ], "Zijde en rang samen wijzen precies één rib aan."),
      },
      next: "d2",
    },
    {
      id: "d2", kind: "opdracht", buildingId: "organen", objectiveId: "d2", title: "Achter de tiende rib", practiceLabel: "Buitenkant en binnenkant",
      scene: "In de Orgaankas bekijk je Dani van achteren, met de ribben erbij. Tussen de ribben door zie je organen liggen.",
      task: task("Zoek wat er links achter de negende tot elfde rib ligt.", [
        hotspot("orgaan", "Tik op het orgaan dat daar opzij ligt, vlak onder het middenrif.", "buik.achter", ["o.lien"], {
          "o.ren.L": "De linkernier ligt dichter bij de wervelkolom en reikt lager.", "o.ren.R": "Dit is Dani's rechterkant, en dit orgaan ligt lager.", "o.gl.suprarenalis.L": "Deze kleine klier ligt boven op de nier, dichter bij de wervelkolom.", "*": "Zoek links in beeld, opzij van de nier en tussen de ribben door.",
        }),
      ], "De [[milt|splen]] ligt links boven in de buik, tegen het middenrif en achter de negende tot elfde rib.", { hint: "Zoek aan de zijkant, tegen de ribben aan, en niet naast de wervelkolom." }),
      replyRight: "Die had ik nooit zo ver naar achter gezocht.", replyWrong: "Is dat niet mijn nier?",
      remediation: {
        text: "Twee organen liggen hier dicht bij elkaar. De nier ligt naast de wervelkolom en steekt onder de ribben uit. De milt ligt hoger en meer opzij, tegen de ribben aan.",
        task: task("Kijk nu van voren, met de voorste organen weggehaald.", [
          hotspot("nier", "Tik op Dani's rechternier.", "buik.diep", ["o.ren.R"], { "o.ren.L": "Dit is de linkernier. Van voren gezien staat rechts van Dani links in beeld.", "o.gl.suprarenalis.R": "Dit is de bijnier, boven op de nier.", "*": "Zoek naast de wervelkolom, aan Dani's rechterkant." }),
        ], "Nieren liggen naast de wervelkolom, aan beide kanten."),
      },
      next: "d3",
    },
    {
      id: "d3", kind: "opdracht", buildingId: "organen", objectiveId: "d3", title: "Een plak door de onderbuik", practiceLabel: "Doorsnede lezen",
      scene: "De docent liet ook een doorsnede lager in de buik zien. Er is hier geen gecontroleerd beeld van, dus je redeneert vanuit de ligging.",
      task: task("Vergelijk het buitenaanzicht met een dwarse doorsnede door de onderbuik.", [
        classify("zijde", "Aan welke kant van Dani ligt elk deel?", { r: "Rechts van Dani", l: "Links van Dani" }, { a: ["[[Blindedarm|Caecum]]", "r"], b: ["[[Dalende dikke darm|Colon descendens]]", "l"], c: ["[[Wormvormig aanhangsel|Appendix vermiformis]]", "r"], d: ["[[Opstijgende dikke darm|Colon ascendens]]", "r"] },
          { a: "De dikke darm begint rechts onder in de buik.", b: "De dikke darm gaat rechts omhoog en links weer omlaag.", c: "Dit aanhangsel zit vast aan het begin van de dikke darm.", d: "Het eerste stuk van de dikke darm loopt rechts omhoog." }),
        choice("beeld", "Je bekijkt de doorsnede vanaf Dani's voeten, met de buik boven. Waar staat de dalende dikke darm in beeld?", { a: "Precies in het midden", b: "Links in beeld", c: "Rechts in beeld" }, ["c"],
          { a: "De dalende dikke darm loopt langs de zijkant van de buik.", b: "Links in beeld hoort bij Dani's rechterkant." }),
      ], "Links van de persoon staat in een dwarse doorsnede rechts in beeld, net als bij een vooraanzicht.", { mediaId: "buik.dikkedarm", context: "Afspraak: een dwarse doorsnede wordt bekeken vanaf de voeten, met de buikzijde boven.", hint: "Volg de dikke darm vanaf het begin: eerst omhoog, dan opzij en dan omlaag." }),
      replyRight: "Dus de darm loopt als een rand om de rest heen.", replyWrong: "Staat links nou links of rechts?",
      remediation: {
        text: "Doe het in twee stappen. Bepaal eerst aan welke kant van Dani het deel ligt. Wissel daarna van kant, omdat je vanaf de voeten kijkt.",
        task: task("Gebruik dezelfde afspraak voor een ander deel.", [
          choice("begin", "Waar staat het begin van de dikke darm in deze doorsnede?", { a: "Rechts in beeld", b: "Links in beeld", c: "In het midden, tegen de wervelkolom" }, ["b"], { a: "Rechts in beeld hoort bij Dani's linkerkant.", c: "De blindedarm ligt opzij, bij het rechterheupbeen." }),
        ], "De blindedarm ligt rechts van Dani en staat dus links in beeld."),
      },
      next: "d4",
    },
    {
      id: "d4", kind: "opdracht", buildingId: "organen", objectiveId: "d4", title: "Precies in het midden", practiceLabel: "Voor en achter",
      scene: "Dani legt een vinger midden op de bovenbuik. \"En als je hier recht naar achteren gaat?\"",
      task: task("Denk een lijn van voor naar achter, midden door de bovenbuik.", [
        order("diepte", "Orden van voor naar achter.", { a: "Wervelkolom", b: "Alvleesklier", c: "Grote lichaamsslagader", d: "Voorste buikwand" }, chain("d", "b", "c", "a"), { "d>b": "De voorste buikwand ligt aan de buitenkant, dus vooraan.", "b>c": "De alvleesklier ligt voor de grote lichaamsslagader.", "c>a": "De grote lichaamsslagader loopt vlak voor de wervelkolom." }),
      ], "Achter de buikwand kom je via de [[alvleesklier|pancreas]] bij de [[grote lichaamsslagader|aorta]] en daarachter bij de wervelkolom.", { hint: "Het bot ligt het verst naar achteren." }),
      replyRight: "Dus dat grote vat ligt helemaal achterin.", replyWrong: "Ligt die slagader dan niet vlak onder mijn huid?",
      remediation: {
        text: "Begin achteraan. De wervelkolom ligt tegen de rug. De grote lichaamsslagader loopt er direct voor. De alvleesklier en de darmen liggen daar weer voor.",
        task: task("Vergelijk de grote lichaamsslagader met de wervelkolom.", [
          choice("vat", "Waar loopt dit vat in de buik?", { a: "Achter de wervelkolom", b: "Vlak achter de navel, tegen de huid", c: "Vlak voor de wervelkolom" }, ["c"], { a: "Achter de wervelkolom liggen vooral rugspieren.", b: "Daar liggen eerst de buikwand en de darmen." }),
        ], "De grote lichaamsslagader loopt in de buik vlak voor de wervelkolom."),
      },
      next: "d5",
    },
    {
      id: "d5", kind: "opdracht", buildingId: "plein", objectiveId: "d5", title: "Een briefje voor de docent", practiceLabel: "Ligging uitleggen",
      scene: "Dani schrijft een kort antwoord op de vraag van de docent.",
      task: task("Geef Dani twee kaarten mee.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "Links achter de onderste ribben ligt de milt.", b: "De milt ligt onder in het bekken.", c: "In een dwarse doorsnede staat jouw linkerkant links in beeld.", d: "De grote lichaamsslagader loopt vlak voor de wervelkolom." }, ["a", "d"],
          { b: "De milt ligt juist hoog, tegen het middenrif.", c: "Je kijkt vanaf de voeten. Jouw linkerkant staat dan rechts in beeld." }),
      ], "De milt ligt hoog en opzij achter de ribben. De grote lichaamsslagader ligt diep, voor de wervelkolom.", { hint: "Eén kaart gaat over een orgaan bij de ribben, de andere over de diepte." }),
      replyRight: "Dat schrijf ik precies zo op.", replyWrong: "Dus wat lag er nou links?",
      remediation: {
        text: "Haal de twee vragen uit elkaar. Eerst: welke kant en hoe hoog. Daarna: hoe diep, gemeten vanaf de buikwand.",
        task: task("Nog één keer, nu van voren en zonder de voorste organen.", [
          hotspot("orgaan", "Tik op het orgaan dat links achter de onderste ribben ligt, opzij van de nier.", "buik.diep", ["o.lien"], { "o.ren.L": "Dit is de linkernier. Zoek hoger en meer opzij.", "*": "Zoek aan Dani's linkerkant, dus rechts in beeld, bovenaan." }),
        ], "Ook van voren gezien ligt de milt hoog en helemaal opzij."),
      },
      next: "einde",
    },
  ],
  summary: "In deze versie kijkt Dani vanaf de rug en aan de andere kant. De opdrachten gaan over het tellen van een andere rib, het orgaan daarachter, een doorsnede door de onderbuik en de diepte midden in de bovenbuik. De doorsnede is in tekst besproken, omdat er nog geen gecontroleerd beeld van is.",
  alternative: "Je had ook bij de wervelkolom kunnen beginnen en van achter naar voren kunnen redeneren.",
};
