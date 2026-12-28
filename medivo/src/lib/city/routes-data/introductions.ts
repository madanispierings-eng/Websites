import type { RouteDefinition } from "../routes";
import type { GraphStep } from "../types";
import { daniB, noorB } from "./second-body";
import { imaniB, jipB, louB, robinB } from "./second-process";
import { chain, choice, classify, count, each, hotspot, introduction, multi, order, predict, sides, task } from "./build";

const kneePartners: GraphStep = {
  id: "partners", kind: "graph", prompt: "Verbind de botten die in het kniegewricht tegen elkaar aan bewegen.", directed: false,
  nodes: [{ id: "a", label: "[[Dijbeen|Femur]]" }, { id: "b", label: "[[Scheenbeen|Tibia]]" }, { id: "c", label: "[[Knieschijf|Patella]]" }, { id: "d", label: "[[Kuitbeen|Fibula]]" }],
  accepted: [[["a", "b"], ["a", "c"]]],
  errors: {
    "a>d": "Het kuitbeen reikt niet tot het dijbeen.", "b>c": "De knieschijf glijdt niet over het scheenbeen, maar over een groeve aan de voorzijde van het dijbeen.",
    "b>d": "Deze twee botten raken elkaar wel, maar vlak onder de knie en niet in het kniegewricht zelf.", "c>d": "De knieschijf en het kuitbeen raken elkaar niet.",
    "mist:a>b": "Het dragende deel van het gewricht ontbreekt nog.", "mist:a>c": "De knieschijf heeft ook een partner. Die ligt er direct achter.",
  },
};

const noor = introduction({
  routeId: "wat-beweegt-daar", title: "Wat beweegt daar?", complaint: "Weten hoe een knie beweegt", theme: "Bewegen", level: 1, second: noorB,
  requiredBuildings: ["skelet", "gewricht"],
  patient: { name: "Noor", age: 26, opening: "Ik buig mijn knie de hele dag, maar ik heb geen idee wat daarbinnen beweegt." },
  objectives: [{ id: "n1", label: "Botten rond de knie aanwijzen" }, { id: "n2", label: "Gewrichtspartners verbinden" }, { id: "n3", label: "Bewegingsrichting kiezen" }, { id: "n4", label: "Bouw en taak koppelen" }, { id: "n5", label: "Kort uitleggen aan Noor" }],
  nodes: [
    {
      id: "n1", kind: "opdracht", buildingId: "skelet", objectiveId: "n1", title: "Boven en onder", practiceLabel: "Botten rond de knie",
      scene: "Noor legt haar hand op haar rechterknie. \"Welke botten komen hier samen?\"",
      task: task("Wijs de twee grote botten van Noors rechterknie aan.", [
        hotspot("boven", "Tik op het bot dat van de heup naar Noors rechterknie loopt.", "knieen.voor", ["femur.R"], { "femur.L": "Het juiste bot, maar aan Noors linkerkant. In vooraanzicht staat haar rechterkant links in beeld.", "*": "Zoek het grote bot boven de knieschijf, aan Noors rechterkant." }),
        hotspot("onder", "Tik op het bot dat het gewicht van de knie naar de enkel draagt.", "knieen.voor", ["tibia.R"], { "fibula.R": "Dit dunne bot ligt ernaast en draagt weinig gewicht.", "tibia.L": "Dit is Noors linkerkant.", "*": "Zoek het dikste bot onder de knie, aan Noors rechterkant." }),
      ], "Het [[dijbeen|femur]] en het [[scheenbeen|tibia]] dragen samen het gewicht door de knie.", { hint: "Bepaal eerst welke knie de rechter van Noor is." }),
      replyRight: "Dus twee grote botten op elkaar.", replyWrong: "Mijn rechterknie zit toch aan deze kant?",
      remediation: {
        text: "In het onderbeen liggen twee botten naast elkaar. Het scheenbeen is dik, ligt aan de binnenkant en draagt het gewicht. Het kuitbeen is dun en ligt aan de buitenkant.",
        task: task("Bekijk de rechterknie nu vanaf de buitenzijde.", [
          hotspot("dun", "Tik op het dunne bot dat niet in het kniegewricht meedoet.", "knie.zij.R", ["fibula.R"], { "tibia.R": "Dit is het dikke, dragende bot. Het gevraagde bot ligt ernaast.", "*": "Zoek onder de knie naar het dunste bot." }),
        ], "Het [[kuitbeen|fibula]] eindigt net onder het kniegewricht."),
      },
      next: "n2",
    },
    {
      id: "n2", kind: "opdracht", buildingId: "gewricht", objectiveId: "n2", title: "Wie beweegt met wie?", practiceLabel: "Gewrichtspartners",
      scene: "In het Gewrichtspaviljoen liggen vier losse botten op tafel. Noor wil weten welke echt tegen elkaar aan bewegen.",
      task: task("Het gaat alleen om verbindingen binnen het kniegewricht zelf.", [kneePartners],
        "In het kniegewricht beweegt het dijbeen op het scheenbeen, en glijdt de knieschijf over het dijbeen.", { hint: "Het dijbeen heeft in de knie twee partners." }),
      replyRight: "De knieschijf doet dus ook echt mee.", replyWrong: "En waar hoort dat losse botje dan bij?",
      remediation: {
        text: "Een gewricht ontstaat waar twee botuiteinden tegenover elkaar liggen. Volg het dijbeen naar beneden: onder vindt het de bovenkant van het scheenbeen, aan de voorkant de achterzijde van de knieschijf.",
        task: task("Noor buigt haar knie langzaam.", [
          choice("schijf", "Waar glijdt de knieschijf langs?", { a: "Over de voorkant van het kuitbeen", b: "Door een groeve aan de voorkant van het dijbeen", c: "Tussen dijbeen en scheenbeen in" }, ["b"], { a: "Het kuitbeen ligt lager en aan de buitenkant.", c: "Tussen die botten liggen de menisken. De knieschijf ligt ervoor." }),
        ], "De knieschijf ligt in de pees van de bovenbeenspier en glijdt over het dijbeen."),
      },
      next: "n3",
    },
    {
      id: "n3", kind: "opdracht", buildingId: "gewricht", objectiveId: "n3", title: "Noor doet het voor", practiceLabel: "Buigen en strekken",
      scene: "Noor hurkt, staat op en trapt tegen een denkbeeldige bal.",
      task: task("Kijk per beweging alleen naar de hoek in de knie.", [
        classify("richting", "Verdeel de bewegingen.", { buigen: "[[Buigen|Flexie]]", strekken: "[[Strekken|Extensie]]" }, {
          a: ["Vanuit stand door de knieën zakken", "buigen"], b: ["Vanuit hurkzit overeind komen", "strekken"], c: ["Het onderbeen naar voren trappen", "strekken"], d: ["De hiel naar de bil brengen", "buigen"],
        }, { a: "De hoek tussen boven- en onderbeen wordt hier kleiner.", b: "De benen worden weer recht. De hoek wordt groter.", c: "Het onderbeen komt in het verlengde van het bovenbeen.", d: "De voorkant van het been gaat open, de knieholte sluit. De hoek wordt kleiner." }),
      ], "Bij buigen wordt de hoek tussen boven- en onderbeen kleiner, bij strekken groter.", { hint: "Is het been aan het eind rechter of juist minder recht?" }),
      replyRight: "Opstaan is dus strekken.", replyWrong: "Ik ga omhoog, maar wat doet mijn knie dan?",
      remediation: {
        text: "Let niet op de richting van het hele lichaam, maar op de hoek. Een recht been heeft een kniehoek van 180 graden. Elke stap daarvandaan is buigen, elke stap ernaartoe is strekken.",
        task: task("Bij het fietsen gaat Noors voet naar het laagste punt van de trapper.", [
          choice("fiets", "Wat doet haar knie op weg naar dat laagste punt?", { a: "Strekken", b: "Buigen", c: "De hoek blijft gelijk" }, ["a"], { b: "Buigen gebeurt juist als de trapper omhoog komt.", c: "De afstand tussen heup en voet verandert, dus de kniehoek ook." }),
        ], "Naar het laagste punt wordt het been langer en rechter: de knie strekt."),
      },
      next: "n4",
    },
    {
      id: "n4", kind: "opdracht", buildingId: "gewricht", objectiveId: "n4", title: "De onderdelen ertussen", practiceLabel: "Bouw van de knie",
      scene: "\"Schuurt dat bot dan niet?\" vraagt Noor. Je opent het model een stukje verder.",
      task: task("Koppel elk onderdeel van de knie aan zijn belangrijkste taak.", [
        classify("taken", "Leg elk onderdeel bij een taak.", { glad: "Glad oppervlak op het botuiteinde", pas: "Betere pasvorm en verdeling van druk", schuif: "Schuiven naar voren en achteren afremmen", smeer: "Smeren en het kraakbeen voeden" }, {
          a: ["[[Kruisbanden|Ligamenta cruciata]]", "schuif"], b: ["[[Gewrichtsvloeistof|Synovia]]", "smeer"], c: ["[[Menisken|Menisci]]", "pas"], d: ["[[Gewrichtskraakbeen|Cartilago articularis]]", "glad"],
        }, { a: "Banden houden botten bij elkaar. Deze lopen kruislings tussen dij- en scheenbeen.", b: "Dit is een vloeistof, geen stevig onderdeel.", c: "Dit zijn twee halvemaanvormige schijven tussen de botten.", d: "Dit is een dunne laag die vastzit op het bot zelf." }),
      ], "Kraakbeen maakt glad, menisken passen en verdelen druk, kruisbanden remmen schuiven en gewrichtsvloeistof smeert.", { hint: "Begin met de vloeistof; die kan maar één taak hebben." }),
      replyRight: "Dus er zit van alles tussen om het soepel te houden.", replyWrong: "Welk deel houdt de botten dan op hun plek?",
      remediation: {
        text: "Kijk naar het materiaal. Een band is stevig en houdt tegen. Een schijf vult ruimte en verdeelt druk. Een laag op het bot maakt glad. Vloeistof smeert.",
        task: task("De bolle uiteinden van het dijbeen rusten op een vrij vlak scheenbeen.", [
          choice("pas", "Welk onderdeel maakt de pasvorm beter?", { a: "De kruisbanden", b: "De gewrichtsvloeistof", c: "De menisken" }, ["c"], { a: "Die remmen vooral het schuiven.", b: "Vloeistof smeert, maar geeft geen vorm." }),
        ], "De menisken vormen samen een ondiepe kom voor het dijbeen."),
      },
      next: "n5",
    },
    {
      id: "n5", kind: "opdracht", buildingId: "plein", objectiveId: "n5", title: "Samenvatten voor Noor", practiceLabel: "Kniegewricht uitleggen",
      scene: "Noor wil het thuis kunnen vertellen.",
      task: task("Geef Noor een korte uitleg met twee kaarten.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "In je knie beweegt het dijbeen op het scheenbeen.", b: "Het kuitbeen draagt het meeste gewicht in je knie.", c: "Je knieschijf glijdt mee over het dijbeen.", d: "Je knieschijf zit vast aan het scheenbeen en beweegt niet." }, ["a", "c"],
          { b: "Het scheenbeen draagt het gewicht. Het kuitbeen reikt niet tot in het kniegewricht.", d: "De knieschijf ligt in een pees en glijdt bij elke buiging mee." }),
      ], "Dijbeen, scheenbeen en knieschijf vormen samen het kniegewricht.", { hint: "Eén kaart gaat over de twee grote botten." }),
      replyRight: "Drie botten dus, en ze bewegen allemaal mee.", replyWrong: "Welke botten doen nu echt mee?",
      remediation: {
        text: "Er zijn twee contactplaatsen: tussen dijbeen en scheenbeen, en tussen dijbeen en knieschijf. Het dijbeen doet dus aan allebei mee.",
        task: task("Eén bot heeft in de knie twee partners.", [
          hotspot("midden", "Tik op dat bot in dit zijaanzicht.", "knie.zij.R", ["femur.R"], { "*": "Dit bot heeft in het kniegewricht maar één partner, of geen enkele." }),
        ], "Het dijbeen maakt contact met het scheenbeen en met de knieschijf."),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Noor loopt verder", scene: "Noor buigt nog een keer door haar knie, lacht en stapt op de tram." },
  ],
  summary: "De opdrachten gingen over de dragende botten, de partners in een gewricht, de bewegingsrichting die je afleest aan de kniehoek en de taak van elk onderdeel. Noor had geen klacht en er is geen diagnose gesteld.",
  alternative: "Je had ook met de beweging kunnen beginnen en daarna de botten kunnen zoeken die dat mogelijk maken.",
  sourceIds: ["bodyparts3d", "openstax-ap2e", "terminologia-anatomica"],
});

const dani = introduction({
  routeId: "achter-de-ribben", title: "Achter de ribben", complaint: "Zien wat er onder een rib ligt", theme: "Bouw van het lichaam", level: 1, second: daniB,
  requiredBuildings: ["skelet", "organen"],
  patient: { name: "Dani", age: 20, opening: "In de anatomieles tikte de docent op een rib en vroeg wat erachter ligt. Ik wist het niet." },
  objectives: [{ id: "d1", label: "Een rib tellen" }, { id: "d2", label: "Orgaan achter de ribben vinden" }, { id: "d3", label: "Links en rechts in een doorsnede" }, { id: "d4", label: "Van voor naar achter ordenen" }, { id: "d5", label: "Kort uitleggen aan Dani" }],
  nodes: [
    {
      id: "d1", kind: "opdracht", buildingId: "skelet", objectiveId: "d1", title: "Welke rib was het?", practiceLabel: "Ribben tellen",
      scene: "Dani herinnert zich dat de docent rechts de zevende rib aanwees.",
      task: task("Tel vanaf de bovenste rib naar beneden.", [
        hotspot("rib", "Tik op Dani's zevende rib aan de rechterkant.", "borstkas.voor", ["rib.7.R"], {
          "rib.7.L": "Goed geteld, maar dit is Dani's linkerkant. In vooraanzicht staat rechts van Dani links in beeld.", "rib.6.R": "Dit is de zesde rib. Je zit er één te hoog.", "rib.8.R": "Dit is de achtste rib. Je zit er één te laag.", "*": "Begin bovenaan bij de eerste rib, die kort is en vlak onder het sleutelbeen ligt.",
        }),
      ], "De eerste rib is de bovenste. Van daaruit tel je naar beneden.", { hint: "De eerste rib is klein en ligt bijna tegen de hals." }),
      replyRight: "Ja, precies daar tikte hij.", replyWrong: "Volgens mij was het net een andere. Zullen we samen tellen?",
      remediation: {
        text: "Tel met je vinger mee vanaf de bovenste rib. Bepaal vooraf de zijde: Dani kijkt je aan, dus Dani's rechterkant staat links in beeld.",
        task: task("Oefen met een rib hogerop.", [
          hotspot("rib", "Tik op Dani's derde rib aan de linkerkant.", "borstkas.voor", ["rib.3.L"], { "rib.3.R": "Dit is Dani's rechterkant.", "*": "Tel opnieuw: de bovenste rib is nummer één." }),
        ], "Eerst de zijde bepalen, daarna tellen vanaf de bovenste rib."),
      },
      next: "d2",
    },
    {
      id: "d2", kind: "opdracht", buildingId: "organen", objectiveId: "d2", title: "De ribben gaan open", practiceLabel: "Buitenkant en binnenkant",
      scene: "In de Orgaankas haal je de ribben weg. Dani houdt een hand op de onderste ribben rechts.",
      task: task("Vergelijk de buitenkant met wat eronder ligt.", [
        hotspot("orgaan", "Tik op het grote buikorgaan dat grotendeels achter Dani's onderste ribben rechts ligt.", "organen.voor", ["o.hepar"], {
          "o.gaster": "De maag ligt vooral aan Dani's linkerkant.", "o.lien": "De milt ligt links, hoog en naar achter.", "o.bronchi.R": "Dit zijn vertakkingen van de luchtwegen, in de borstholte. Zoek onder het middenrif.", "o.colon.ascendens": "Dit deel van de dikke darm ligt lager, onder de ribben.", "*": "Zoek vlak onder het middenrif, aan Dani's rechterkant.",
        }),
      ], "De [[lever|hepar]] ligt rechts boven in de buik, onder het middenrif en grotendeels achter de onderste ribben.", { hint: "Zoek het grootste orgaan direct onder het middenrif." }),
      replyRight: "Dus die ribben beschermen ook een buikorgaan.", replyWrong: "Ligt dat niet aan de andere kant?",
      remediation: {
        text: "De ribben lopen verder naar beneden dan de borstholte. Het middenrif staat bol omhoog, waardoor de bovenste buikorganen toch achter ribben liggen: rechts de lever, links de milt en een deel van de maag.",
        task: task("Kijk nu naar de andere kant van Dani.", [
          hotspot("links", "Tik op een buikorgaan dat links achter de onderste ribben ligt.", "organen.voor", ["o.lien", "o.gaster"], { "o.hepar": "Dit orgaan ligt vooral rechts.", "o.cor": "Het hart ligt in de borstholte, boven het middenrif.", "*": "Zoek links boven in de buik, vlak onder het middenrif." }),
        ], "Links achter de onderste ribben liggen de milt en een deel van de maag."),
      },
      next: "d3",
    },
    {
      id: "d3", kind: "opdracht", buildingId: "organen", objectiveId: "d3", title: "Een plak door de bovenbuik", practiceLabel: "Doorsnede lezen",
      scene: "De docent had ook een doorsnede. Er is hier geen gecontroleerd beeld van, dus je redeneert vanuit de ligging.",
      task: task("Vergelijk het buitenaanzicht met een dwarse doorsnede door de bovenbuik.", [
        classify("zijde", "Aan welke kant van Dani ligt het grootste deel van elk orgaan?", { r: "Rechts van Dani", l: "Links van Dani" }, { a: ["[[Milt|Splen]]", "l"], b: ["[[Lever|Hepar]]", "r"], c: ["[[Maag|Gaster]]", "l"], d: ["[[Galblaas|Vesica biliaris]]", "r"] },
          { a: "De milt ligt tegen de linkerribben.", b: "De lever vult vooral de rechterbovenbuik.", c: "De maag ligt grotendeels links van het midden.", d: "De galblaas ligt tegen de onderkant van de lever, dus rechts." }),
        choice("beeld", "Je bekijkt de doorsnede vanaf Dani's voeten, met de buik boven. Waar staat de lever in beeld?", { a: "Links in beeld", b: "Rechts in beeld", c: "Precies in het midden" }, ["a"],
          { b: "Je kijkt vanaf de voeten naar boven. Dani's rechterkant ligt dan tegenover jouw linkerhand.", c: "De lever ligt voor het grootste deel aan één kant." }),
      ], "Een dwarse doorsnede wordt volgens afspraak vanaf de voeten bekeken. Rechts van de persoon staat dan links in beeld, net als bij een vooraanzicht.", { mediaId: "organen.voor", context: "Afspraak: een dwarse doorsnede wordt bekeken vanaf de voeten, met de buikzijde boven.", hint: "Stel je voor dat je bij Dani's voeten staat en naar het hoofd kijkt." }),
      replyRight: "Dan lijkt het toch op het vooraanzicht.", replyWrong: "Kijk ik dan van boven of van onder?",
      remediation: {
        text: "Ga in gedachten bij Dani's voeten staan terwijl Dani op de rug ligt. Dani's rechterkant ligt dan aan jouw linkerhand. Daarom staat rechts van de persoon links in beeld.",
        task: task("Gebruik dezelfde afspraak voor een ander orgaan.", [
          choice("milt", "Waar staat de milt in deze doorsnede?", { a: "Links in beeld, vooraan", b: "Rechts in beeld, meer naar achter", c: "Links in beeld, meer naar achter" }, ["b"], { a: "Links in beeld hoort bij Dani's rechterkant.", c: "Achter klopt, maar de zijde niet. De milt ligt aan Dani's linkerkant." }),
        ], "De milt ligt links achter in de bovenbuik en staat dus rechts in beeld."),
      },
      next: "d4",
    },
    {
      id: "d4", kind: "opdracht", buildingId: "organen", objectiveId: "d4", title: "Diepte in de doorsnede", practiceLabel: "Voor en achter",
      scene: "Dani legt een hand links op de bovenbuik. \"En wat ligt er dan achter wat?\"",
      task: task("Denk een lijn van de voorzijde naar de rug, links in de bovenbuik.", [
        order("diepte", "Orden van voor naar achter.", { a: "Linkernier", b: "Maag", c: "Staart van de alvleesklier" }, chain("b", "c", "a"), { "b>c": "De alvleesklier ligt achter de maag.", "c>a": "De nier ligt tegen de achterste buikwand, nog achter de alvleesklier." }),
      ], "De maag ligt voor, daarachter de [[alvleesklier|pancreas]] en tegen de achterste buikwand de [[nier|ren]].", { hint: "De nieren liggen het dichtst bij de rug." }),
      replyRight: "Dus van voren tik je eerst op de maag.", replyWrong: "Zit een nier dan niet gewoon vooraan?",
      remediation: {
        text: "Sommige organen liggen tegen de achterste buikwand. Dat geldt voor de nieren en voor het grootste deel van de alvleesklier. De maag ligt daarvoor.",
        task: task("Deze organen liggen op verschillende diepte.", [
          classify("wand", "Verdeel de organen.", { voor: "Meer naar voren", achter: "Tegen de achterste buikwand" }, { a: ["Rechternier", "achter"], b: ["Dwarse deel van de dikke darm", "voor"], c: ["Maag", "voor"] }, { a: "Beide nieren liggen naast de wervelkolom.", b: "Dit deel hangt vrij voor in de buik.", c: "De maag ligt voor de alvleesklier." }),
        ], "Nieren liggen achterin, naast de wervelkolom. Maag en dwarse dikke darm liggen meer naar voren."),
      },
      next: "d5",
    },
    {
      id: "d5", kind: "opdracht", buildingId: "plein", objectiveId: "d5", title: "Terug naar de les", practiceLabel: "Ligging uitleggen",
      scene: "Dani wil morgen zelf het antwoord geven.",
      task: task("Geef Dani twee kaarten mee.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "Achter ribben liggen alleen longen en hart.", b: "Rechts achter de onderste ribben ligt vooral de lever.", c: "In een dwarse doorsnede staat jouw rechterkant links in beeld.", d: "De nieren liggen vlak achter de voorste buikwand." }, ["b", "c"],
          { a: "Het middenrif staat bol, dus ook buikorganen liggen achter ribben.", d: "De nieren liggen juist achterin." }),
      ], "De onderste ribben beschermen ook buikorganen, en een doorsnede lees je vanuit de persoon.", { hint: "Eén kaart gaat over ligging, de andere over het lezen van een beeld." }),
      replyRight: "Nu durf ik mijn hand wel op te steken.", replyWrong: "Dus wat lag er nou achter die rib?",
      remediation: {
        text: "Verbind buiten en binnen in twee stappen: bepaal eerst de zijde vanuit Dani en kijk daarna wat er onder het middenrif ligt.",
        task: task("Nog één keer van buiten naar binnen.", [
          hotspot("orgaan", "Tik op het orgaan dat rechts achter de onderste ribben ligt, nu met de ribben erbij.", "organen.ribben", ["o.hepar"], { "*": "Zoek aan Dani's rechterkant, dus links in beeld, vlak onder het middenrif." }),
        ], "Rechts achter de onderste ribben ligt de lever."),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Dani is klaar voor de les", scene: "Dani telt nog een keer de ribben en loopt naar de tramhalte." },
  ],
  summary: "De opdrachten gingen over het tellen van een rib, het orgaan erachter, het verschil tussen buitenaanzicht en doorsnede, en de volgorde van organen van voor naar achter. De doorsnede is in tekst besproken, omdat er nog geen gecontroleerd beeld van is.",
  alternative: "Je had ook met de doorsnede kunnen beginnen en van daaruit terug kunnen redeneren naar de rib.",
  sourceIds: ["bodyparts3d", "openstax-ap2e", "terminologia-anatomica"],
});

const jip = introduction({
  routeId: "nooit-helemaal-klaar", title: "Nooit helemaal klaar", complaint: "Begrijpen hoe bot zich vernieuwt", theme: "Processen in het lichaam", level: 2, second: jipB,
  requiredBuildings: ["skelet", "cel"],
  patient: { name: "Jip", age: 23, opening: "In een folder staat dat mijn skelet steeds vernieuwd wordt. Hoe kan dat, als bot zo hard is?" },
  objectives: [{ id: "j1", label: "De plek op het skelet vinden" }, { id: "j2", label: "Botcellen en taken koppelen" }, { id: "j3", label: "Vernieuwing op volgorde zetten" }, { id: "j4", label: "Een verandering voorspellen" }, { id: "j5", label: "Kort uitleggen aan Jip" }],
  nodes: [
    {
      id: "j1", kind: "opdracht", buildingId: "skelet", objectiveId: "j1", title: "De plek uit de folder", practiceLabel: "Bot aanwijzen",
      scene: "In Jips folder is een plek in het linkerbovenarmbeen gemarkeerd.",
      task: task("Zoek het bot uit de folder op het skelet.", [
        hotspot("bot", "Tik op Jips linker [[opperarmbeen|humerus]].", "skelet.voor", ["humerus.L"], { "humerus.R": "Het juiste bot, maar aan Jips rechterkant. In vooraanzicht staat links van Jip rechts in beeld.", "radius.L": "Dit bot ligt in de onderarm.", "ulna.L": "Dit bot ligt in de onderarm.", "*": "Zoek het lange bot tussen schouder en elleboog, aan Jips linkerkant." }),
      ], "Het opperarmbeen loopt van de schouder tot de elleboog. Net als elk ander bot wordt het je hele leven vernieuwd.", { hint: "Jip kijkt je aan." }),
      replyRight: "Ja, die stond in de folder.", replyWrong: "In de folder was het mijn andere kant, geloof ik.",
      remediation: {
        text: "Begin bij de zijde. Jip kijkt je aan, dus Jips linkerkant staat rechts in beeld. Zoek daarna het bot tussen schouder en elleboog.",
        task: task("Bekijk hetzelfde bot van achteren.", [
          hotspot("bot", "Tik op Jips linker opperarmbeen in dit achteraanzicht.", "skelet.achter", ["humerus.L"], { "humerus.R": "Van achteren gezien staat links van Jip ook links in beeld.", "*": "Zoek tussen schouder en elleboog." }),
        ], "Van achteren gezien staan jouw links en Jips links aan dezelfde kant."),
      },
      next: "j2",
    },
    {
      id: "j2", kind: "opdracht", buildingId: "cel", objectiveId: "j2", title: "Wie werkt daar?", practiceLabel: "Botcellen herkennen",
      scene: "In het Celatelier vergroot je de gemarkeerde plek. Jip ziet drie soorten cellen.",
      task: task("Koppel elke botcel aan haar werk.", [
        classify("cellen", "Leg elke cel bij haar belangrijkste taak.", { weg: "Breekt bot af", maak: "Maakt nieuwe botmatrix", meet: "Ligt ingesloten in het bot en registreert belasting" }, { a: ["[[Botcel|Osteocyt]]", "meet"], b: ["Osteoclast", "weg"], c: ["Osteoblast", "maak"] },
          { a: "Deze cel zit in een eigen holte, omgeven door bot.", b: "Deze grote cel heeft meerdere kernen en lost bot op.", c: "Deze cel ligt op het oppervlak en bouwt op." }),
      ], "Osteoclasten breken af, osteoblasten bouwen op en osteocyten registreren belasting vanuit het bot zelf.", { hint: "Eén van de drie cellen ligt niet op het oppervlak, maar in het bot." }),
      replyRight: "Dus er wordt gesloopt en gebouwd tegelijk.", replyWrong: "Welke van die cellen maakt nou iets nieuws?",
      remediation: {
        text: "Kijk naar de plaats en het uiterlijk. De afbrekende cel is groot, heeft meerdere kernen en ligt in een ondiepe put. De opbouwende cellen liggen naast elkaar op het oppervlak. De ingesloten cel ligt in een kleine holte in het bot.",
        task: task("Je ziet een grote cel met meerdere kernen in een ondiepe put op het botoppervlak.", [
          choice("cel", "Welke cel is dit?", { a: "Een osteoblast", b: "Een osteocyt", c: "Een osteoclast" }, ["c"], { a: "Osteoblasten hebben één kern en liggen in een rij.", b: "Een osteocyt ligt volledig ingesloten in het bot." }),
        ], "Veel kernen en een put in het bot horen bij de osteoclast."),
      },
      next: "j3",
    },
    {
      id: "j3", kind: "opdracht", buildingId: "cel", objectiveId: "j3", title: "Eén ronde vernieuwing", practiceLabel: "Volgorde van vernieuwing",
      scene: "\"Maar in welke volgorde gaat dat dan?\" vraagt Jip.",
      task: task("Zet één ronde botvernieuwing op volgorde.", [
        order("ronde", "Orden van begin naar eind.", { a: "De nieuwe matrix verkalkt en wordt hard.", b: "Osteoclasten hechten aan het botoppervlak.", c: "Osteoblasten vullen de put met nieuwe matrix.", d: "Er ontstaat een kleine put in het bot." }, chain("b", "d", "c", "a"),
          { "b>d": "De put ontstaat doordat osteoclasten bot oplossen.", "d>c": "Er kan pas gevuld worden als er een put is.", "c>a": "Eerst wordt zachte matrix gemaakt. Daarna slaat kalk neer." }),
      ], "Botvernieuwing begint met afbraak, daarna volgt opbouw met zachte matrix en ten slotte verkalking.", { hint: "Eerst maakt een cel ruimte." }),
      replyRight: "Eerst weg, dan pas nieuw.", replyWrong: "Kun je iets vullen als er nog geen gat is?",
      remediation: {
        text: "Vergelijk het met een stukje straat. Eerst gaan de oude stenen eruit, dan komt er nieuw materiaal in en daarna wordt het hard. In bot doen osteoclasten het eerste deel en osteoblasten het tweede.",
        task: task("In een put liggen osteoblasten op een laag zachte, nog niet verkalkte matrix.", [
          choice("daarna", "Wat gebeurt hierna met die laag?", { a: "Er slaat kalk in neer.", b: "Osteoclasten maken de put voor het eerst.", c: "De laag wordt spierweefsel." }, ["a"], { b: "De put is er al. Afbraak ging hieraan vooraf.", c: "Botmatrix verandert niet in spierweefsel." }),
        ], "Na de aanmaak van matrix volgt verkalking."),
      },
      next: "j4",
    },
    {
      id: "j4", kind: "opdracht", buildingId: "cel", objectiveId: "j4", title: "Als het evenwicht verschuift", practiceLabel: "Evenwicht voorspellen",
      scene: "Jip vraagt wat er gebeurt als het bouwen achterblijft. Je maakt er een gedachte-experiment van.",
      task: task("In dit gedachte-experiment werken osteoblasten maandenlang minder hard. Osteoclasten blijven precies even actief.", [
        predict("maanden", "Voorspel wat er na enkele maanden is veranderd.", { a: ["Hoeveelheid nieuwe botmatrix per week", "down"], b: ["Hoeveelheid bot die per week wordt afgebroken", "same"], c: ["Totale hoeveelheid bot", "down"] },
          { a: "Osteoblasten maken de matrix. Werken ze minder, dan komt er minder bij.", b: "De osteoclasten bleven volgens het gegeven even actief.", c: "Er gaat evenveel weg, maar er komt minder bij. Het totaal daalt." }),
      ], "De hoeveelheid bot hangt af van de balans tussen afbraak en opbouw. Blijft de afbraak gelijk en daalt de opbouw, dan neemt het totaal af.", { hint: "Vergelijk wat erbij komt met wat eraf gaat." }),
      replyRight: "Het gaat dus om de balans.", replyWrong: "Als er minder bij komt, blijft er dan evenveel over?",
      remediation: {
        text: "Behandel het als een bad met een kraan en een afvoer. Opbouw is de kraan, afbraak de afvoer. Het peil verandert zodra die twee ongelijk zijn.",
        task: task("Stel nu dat opbouw en afbraak allebei even sterk toenemen.", [
          choice("totaal", "Wat gebeurt er met de totale hoeveelheid bot?", { a: "Die neemt sterk toe.", b: "Die blijft ongeveer gelijk, maar het bot wordt sneller vernieuwd.", c: "Die neemt sterk af." }, ["b"], { a: "Er gaat ook meer af.", c: "Er komt ook meer bij." }),
        ], "Gelijke toename verandert het tempo, niet het totaal."),
      },
      next: "j5",
    },
    {
      id: "j5", kind: "opdracht", buildingId: "plein", objectiveId: "j5", title: "De folder in twee zinnen", practiceLabel: "Botvernieuwing uitleggen",
      scene: "Jip wil achter op de folder een korte uitleg schrijven.",
      task: task("Geef Jip twee kaarten.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "Bot leeft: cellen breken het af en bouwen het op.", b: "Volwassen bot verandert niet meer.", c: "Osteoblasten lossen oud bot op.", d: "De hoeveelheid bot hangt af van afbraak en opbouw samen." }, ["a", "d"], { b: "Ook bij volwassenen gaat de vernieuwing door.", c: "Osteoblasten bouwen op. Osteoclasten breken af." }),
      ], "Bot is levend weefsel dat steeds wordt afgebroken en opgebouwd.", { hint: "Eén kaart gaat over de cellen, de andere over de balans." }),
      replyRight: "Hard, maar toch levend. Mooi.", replyWrong: "Dus bot leeft wel of niet?",
      remediation: {
        text: "Onderscheid materiaal en cellen. De verkalkte matrix maakt bot hard. De cellen in en op die matrix zorgen dat het vernieuwd wordt.",
        task: task("Verdeel de onderdelen van bot.", [
          classify("delen", "Leg elk onderdeel bij de goede groep.", { cel: "Levende cel", matrix: "Materiaal tussen de cellen" }, { a: ["Collageen", "matrix"], b: ["Osteocyt", "cel"], c: ["Calciumzouten", "matrix"], d: ["Osteoclast", "cel"] }, { a: "Collageen is een eiwit in de matrix.", b: "Namen op -cyt horen bij cellen.", c: "Deze zouten maken de matrix hard.", d: "Dit is een cel met meerdere kernen." }),
        ], "Cellen doen het werk; collageen en calciumzouten vormen de matrix."),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Jip vouwt de folder op", scene: "Jip steekt de folder in een jaszak en loopt naar de tram." },
  ],
  summary: "De opdrachten gingen over een plek op het skelet en de cellen die daar werken, de volgorde van de vernieuwing en wat er gebeurt als de balans verschuift. Jip had geen klacht en er is geen diagnose gesteld.",
  alternative: "Je had ook met de balans kunnen beginnen en daarna pas de cellen erbij kunnen zoeken.",
  sourceIds: ["bodyparts3d", "openstax-ap2e"],
});

const imani = introduction({
  routeId: "stabiel-door-bijsturen", title: "Stabiel door bijsturen", complaint: "Begrijpen hoe het lichaam iets constant houdt", theme: "Processen in het lichaam", level: 2, second: imaniB,
  requiredBuildings: ["skelet", "fysio"],
  patient: { name: "Imani", age: 25, opening: "Ik lees dat het calcium in je bloed steeds bijna gelijk blijft. Wie regelt dat eigenlijk?" },
  objectives: [{ id: "i1", label: "Taken van het skelet herkennen" }, { id: "i2", label: "Onderdelen van een regelkring" }, { id: "i3", label: "De verandering voorspellen" }, { id: "i4", label: "De kring op volgorde zetten" }, { id: "i5", label: "Kort uitleggen aan Imani" }],
  nodes: [
    {
      id: "i1", kind: "opdracht", buildingId: "skelet", objectiveId: "i1", title: "Meer dan een geraamte", practiceLabel: "Taken van het skelet",
      scene: "Imani kijkt naar het skelet. \"Wat heeft dit met mijn bloed te maken?\"",
      task: task("Het skelet doet meer dan je rechtop houden.", [
        multi("taken", "Kies de drie taken die bij het skelet horen.", { a: "Ureum uitscheiden", b: "Organen beschermen", c: "Calcium opslaan", d: "Insuline maken", e: "Het lichaam steunen" }, ["b", "c", "e"], { a: "Uitscheiding van ureum gebeurt vooral door de nieren.", d: "Insuline komt uit de alvleesklier.", "mist:c": "Het grootste deel van het calcium in het lichaam zit in bot. Die taak hoort er ook bij." }),
      ], "Het skelet steunt en beschermt, en bevat bijna al het calcium van het lichaam. Daardoor is het ook een voorraad.", { mediaId: "skelet.voor", hint: "Eén van de taken gaat over een voorraad." }),
      replyRight: "Een voorraad dus. Dat wist ik niet.", replyWrong: "Waar komt het calcium in mijn bloed dan vandaan?",
      remediation: {
        text: "Bot is hard door calciumzouten. Dat maakt het stevig, en het maakt het skelet tegelijk tot de grootste voorraad calcium. In het bloed zit maar een heel klein deel.",
        task: task("Imani vergelijkt drie plekken in het lichaam.", [
          choice("voorraad", "Waar zit verreweg het meeste calcium?", { a: "In het bloed", b: "In de spieren", c: "In het skelet" }, ["c"], { a: "In het bloed zit een klein deel, dat nauwkeurig geregeld wordt.", b: "Spieren gebruiken calcium, maar bevatten veel minder dan bot." }),
        ], "Ongeveer 99 procent van het calcium zit in het skelet."),
      },
      next: "i2",
    },
    {
      id: "i2", kind: "opdracht", buildingId: "fysio", objectiveId: "i2", title: "Meten en bijsturen", practiceLabel: "Onderdelen van een regelkring",
      scene: "In de Fysiologiecentrale staat een regelkring met lege plekken.",
      task: task("Vul de regelkring voor calcium in het bloed in.", [
        classify("rollen", "Geef elk onderdeel zijn rol.", { grootheid: "Wat constant blijft", meter: "Wie meet", signaal: "Het signaal", uitvoer: "Wie uitvoert" }, { a: ["[[Bijschildklieren|Glandulae parathyroideae]]", "meter"], b: ["Bot en nieren", "uitvoer"], c: ["Calcium in het bloed", "grootheid"], d: ["Parathormoon (PTH)", "signaal"] },
          { a: "Cellen in deze kleine klieren merken op hoeveel calcium er in het bloed is.", b: "Deze organen reageren op het hormoon.", c: "Hier draait de hele regeling om.", d: "Een hormoon brengt een boodschap over via het bloed." }),
      ], "De bijschildklieren meten het calcium en geven PTH af. Bot en nieren voeren de opdracht uit.", { hint: "Zoek eerst het onderdeel dat via het bloed een boodschap brengt." }),
      replyRight: "Net een thermostaat.", replyWrong: "Wie merkt het dan als er te weinig is?",
      remediation: {
        text: "Vergelijk het met de verwarming. De temperatuur is wat je constant wilt houden, de thermostaat meet, de draad geeft het signaal door en de ketel voert uit.",
        task: task("Bij het regelen van de lichaamstemperatuur meet de hypothalamus, een deel van de hersenen, de temperatuur.", [
          choice("zweet", "Welke rol hebben de zweetklieren in deze kring?", { a: "Ze voeren uit.", b: "Ze meten.", c: "Ze zijn de grootheid die constant blijft." }, ["a"], { b: "Het meten gebeurt hier in de hypothalamus.", c: "De temperatuur is de geregelde grootheid." }),
        ], "Zweetklieren krijgen een opdracht en veranderen de temperatuur. Ze voeren dus uit."),
      },
      next: "i3",
    },
    {
      id: "i3", kind: "opdracht", buildingId: "fysio", objectiveId: "i3", title: "Voorspel de reactie", practiceLabel: "Reactie voorspellen",
      scene: "Je zet in het model het calcium in het bloed iets lager. Imani wil eerst zelf raden wat er gebeurt.",
      task: task("Het calcium in het bloed daalt licht. De regelkring werkt normaal.", [
        predict("reactie", "Voorspel de reactie in de uren daarna.", { a: ["Afgifte van PTH", "up"], b: ["Calcium dat uit bot vrijkomt", "up"], c: ["Calcium dat de nier terughaalt uit de voorurine", "up"] },
          { a: "De bijschildklieren reageren op een daling met meer PTH.", b: "PTH zorgt dat er meer calcium uit de voorraad in bot komt.", c: "De nier houdt meer calcium vast, zodat er minder verloren gaat met de urine." }),
      ], "Bij een daling stijgt PTH. Daardoor komt calcium vrij uit bot en houdt de nier meer calcium vast.", { hint: "Elke reactie moet de daling tegenwerken." }),
      replyRight: "Alles werkt dus tegen de daling in.", replyWrong: "Zou mijn lichaam het dan nog verder laten zakken?",
      remediation: {
        text: "Vraag je bij elke stap af of die het calcium weer omhoog brengt. Het signaal wordt sterker als het calcium daalt, en de uitvoerders zorgen voor meer calcium in het bloed.",
        task: task("Draai het voorbeeld om: het calcium in het bloed stijgt licht.", [
          predict("omgekeerd", "Voorspel de reactie van de regelkring.", { a: ["Afgifte van PTH", "down"], b: ["Calcium dat door PTH uit bot vrijkomt", "down"] }, { a: "Bij een stijging is minder van dit signaal nodig.", b: "Met minder signaal komt er ook minder calcium uit bot vrij." }),
        ], "Bij een stijging neemt PTH af en komt er minder calcium uit bot."),
      },
      next: "i4",
    },
    {
      id: "i4", kind: "opdracht", buildingId: "fysio", objectiveId: "i4", title: "De kring sluiten", practiceLabel: "Volgorde in de regelkring",
      scene: "\"En hoe weet het lichaam wanneer het moet stoppen?\" vraagt Imani.",
      task: task("Zet de regelkring op volgorde, vanaf het moment dat het calcium daalt.", [
        order("kring", "Orden van begin naar eind.", { a: "Bot en nieren brengen meer calcium in het bloed.", b: "De afgifte van PTH neemt weer af.", c: "Het calcium in het bloed daalt.", d: "Het calcium in het bloed stijgt weer.", e: "De bijschildklieren geven meer PTH af." }, chain("c", "e", "a", "d", "b"),
          { "c>e": "De daling is de aanleiding voor het signaal.", "e>a": "Bot en nieren reageren pas als het hormoon er is.", "a>d": "De stijging is het gevolg van wat bot en nieren doen.", "d>b": "Het signaal neemt af doordat het calcium weer gestegen is." }),
      ], "Het resultaat van de reactie remt het signaal weer af. Dat heet negatieve terugkoppeling.", { hint: "Het laatste onderdeel zet de reactie weer uit." }),
      replyRight: "Dus het succes zet zichzelf uit.", replyWrong: "Maar dan zou het door blijven stijgen?",
      remediation: {
        text: "Loop de kring in vier vragen langs: wat verandert er, wie merkt het, wat doen de uitvoerders en wat betekent dat voor het signaal.",
        task: task("Het calcium is na de reactie weer op het oude niveau.", [
          choice("stop", "Waarom gaat de afgifte van PTH nu omlaag?", { a: "Omdat de voorraad in het bot leeg is.", b: "Omdat de bijschildklieren meten dat het calcium hersteld is.", c: "Omdat de nieren alle PTH hebben opgeslagen." }, ["b"], { a: "De voorraad in bot is veel groter dan wat hiervoor nodig is.", c: "De nieren slaan geen PTH op als stopsignaal." }),
        ], "De gemeten waarde bepaalt het signaal. Is de waarde hersteld, dan neemt het signaal af."),
      },
      next: "i5",
    },
    {
      id: "i5", kind: "opdracht", buildingId: "plein", objectiveId: "i5", title: "In twee kaarten", practiceLabel: "Regelkring uitleggen",
      scene: "Imani wil het principe onthouden, niet alle details.",
      task: task("Kies de uitleg voor Imani.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "Stabiel betekent dat er nooit iets verandert.", b: "Bij negatieve terugkoppeling werkt de reactie de verandering tegen.", c: "Negatieve terugkoppeling betekent dat er iets misgaat.", d: "Je skelet is ook een voorraad calcium." }, ["b", "d"], { a: "Er zijn steeds kleine schommelingen, die worden bijgestuurd.", c: "Negatief betekent hier: tegengesteld aan de verandering." }),
      ], "Een regelkring meet, vergelijkt en werkt een verandering tegen. Bij calcium is het skelet de voorraad.", { hint: "Eén kaart gaat over het principe, de andere over het skelet." }),
      replyRight: "Negatief is hier dus juist gunstig.", replyWrong: "Klinkt negatief niet alsof er iets fout gaat?",
      remediation: {
        text: "Het woord negatief gaat over de richting. Gaat iets omlaag, dan duwt de reactie omhoog. Gaat iets omhoog, dan duwt de reactie omlaag.",
        task: task("Verdeel de voorbeelden.", [
          classify("richting", "Werkt de reactie de verandering tegen, of versterkt ze die?", { tegen: "Werkt tegen", mee: "Versterkt" }, { a: ["Je krijgt het warm en gaat zweten.", "tegen"], b: ["Een microfoon hoort zijn eigen luidspreker en gaat steeds harder fluiten.", "mee"], c: ["De kamer koelt af en de verwarming slaat aan.", "tegen"] }, { a: "Zweten koelt af.", b: "Het geluid wordt steeds harder, dus de verandering groeit.", c: "De verwarming brengt de temperatuur weer omhoog." }),
        ], "Negatieve terugkoppeling werkt een verandering tegen. Positieve terugkoppeling versterkt haar."),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Imani bedankt je", scene: "Imani tekent de kring over in een schrift en stapt op de tram." },
  ],
  summary: "De opdrachten gingen over het skelet als voorraad, de onderdelen van een regelkring, de reactie op een daling en waardoor die reactie weer stopt. Imani had geen klacht en er is geen diagnose gesteld.",
  alternative: "Je had ook met een stijging van het calcium kunnen beginnen. Dezelfde kring werkt dan in de andere richting.",
  sourceIds: ["bodyparts3d", "openstax-ap2e"],
});

const robin = introduction({
  routeId: "een-woord-in-het-verslag", title: "Een woord in het verslag", complaint: "Een plaatsaanduiding begrijpen", theme: "Taal en cijfers", level: 1, second: robinB,
  requiredBuildings: ["skelet", "taal"],
  patient: { name: "Robin", age: 22, opening: "Ik oefen met een verzonnen verslag. Er staat \"distaal\" en \"lateraal\" en ik weet niet waar ik moet kijken." },
  objectives: [{ id: "r1", label: "De duimzijde vinden" }, { id: "r2", label: "Richtingswoorden vertalen" }, { id: "r3", label: "Een botnaam vertalen" }, { id: "r4", label: "De plek uit het verslag aanwijzen" }, { id: "r5", label: "Kort uitleggen aan Robin" }],
  nodes: [
    {
      id: "r1", kind: "opdracht", buildingId: "skelet", objectiveId: "r1", title: "De houding van het plaatje", practiceLabel: "Duimzijde vinden",
      scene: "Robin legt een arm op tafel, met de handpalm naar boven. Op het beeld wijst de handpalm naar voren.",
      task: task("Bekijk de rechterarm in de standaardhouding, met de handpalm naar voren.", [
        hotspot("onderarm", "Tik op het onderarmsbot aan de kant van de duim.", "arm.voor.R", ["radius.R"], { "ulna.R": "Dit bot ligt aan de kant van de pink.", "humerus.R": "Dit bot ligt in de bovenarm.", "*": "Zoek tussen elleboog en pols en kies het bot dat naar de duim loopt." }),
      ], "In de standaardhouding wijst de handpalm naar voren. De duim ligt dan aan de buitenkant, en daar ligt het [[spaakbeen|radius]].", { hint: "Zoek eerst de duim en volg die naar de onderarm." }),
      replyRight: "De duim is dus een goed houvast.", replyWrong: "Mijn duim zit toch aan de andere kant?",
      remediation: {
        text: "Zoek eerst de hand op en vind de duim: die heeft twee kootjes, de andere vingers hebben er drie. Volg daarna de duimkant omhoog naar de onderarm.",
        task: task("Bekijk nu de rug van dezelfde rechterhand.", [
          hotspot("duim", "Tik op een bot van de duim.", "hand.rug.R", ["hand.meta.1.R", "hand.1.proximalis.R", "hand.1.distalis.R"], { "*": "De duim staat los van de andere vingers en heeft twee kootjes." }),
        ], "De duim herken je aan twee kootjes en de afwijkende stand."),
      },
      next: "r2",
    },
    {
      id: "r2", kind: "opdracht", buildingId: "taal", objectiveId: "r2", title: "Vier richtingen", practiceLabel: "Richtingswoorden",
      scene: "In de Medische bibliotheek ligt een kaartenbak met richtingswoorden.",
      task: task("Vertaal de richtingswoorden voor een arm of been.", [
        classify("woorden", "Leg elk woord bij de goede betekenis.", { romp: "Dichter bij de romp", vanaf: "Verder van de romp", midden: "Dichter bij het midden van het lichaam", buiten: "Verder van het midden van het lichaam" }, { a: ["Distaal", "vanaf"], b: ["Mediaal", "midden"], c: ["Proximaal", "romp"], d: ["Lateraal", "buiten"] },
          { a: "Denk aan distantie: afstand tot de romp.", b: "Denk aan medium, het midden.", c: "Dit woord komt van het Latijnse proximus: het dichtstbij.", d: "Latus betekent zijde." }),
      ], "Proximaal en distaal gaan over de afstand tot de romp. Mediaal en lateraal gaan over de afstand tot het midden.", { hint: "Twee woorden gaan over de romp, twee over het midden." }),
      replyRight: "Distaal is dus verder weg. Dat helpt.", replyWrong: "Verder weg van wat precies?",
      remediation: {
        text: "Werk met twee paren. Proximaal en distaal lees je langs de lengte van arm of been. Mediaal en lateraal lees je dwars daarop, vanuit het midden van het lichaam.",
        task: task("Vergelijk twee gewrichten in dezelfde arm.", [
          choice("pols", "Hoe ligt de pols ten opzichte van de elleboog?", { a: "Proximaal", b: "Distaal", c: "Mediaal" }, ["b"], { a: "Dat zou betekenen dat de pols dichter bij de romp ligt.", c: "Dat woord gaat over de afstand tot het midden, niet over de lengte van de arm." }),
        ], "De pols ligt verder van de romp dan de elleboog, dus distaal."),
      },
      next: "r3",
    },
    {
      id: "r3", kind: "opdracht", buildingId: "taal", objectiveId: "r3", title: "Een naam uit het verslag", practiceLabel: "Botnaam vertalen",
      scene: "In het verzonnen verslag staat: \"Drukgevoelig aan het distale uiteinde van de radius.\"",
      task: task("Vertaal de botnaam uit deze zin.", [
        { id: "naam", kind: "text", prompt: "Typ de Nederlandse naam van de radius.", accepted: ["spaakbeen", "het spaakbeen", "spaakbeen (radius)"], placeholder: "Nederlandse naam", errors: { ellepijp: "De ellepijp is de ulna. Die ligt aan de pinkzijde.", "de ellepijp": "De ellepijp is de ulna. Die ligt aan de pinkzijde.", "*": "Het gaat om het onderarmsbot aan de duimzijde. De naam lijkt op een onderdeel van een wiel." } },
        choice("plek", "Welk gewricht ligt het dichtst bij het distale uiteinde van dit bot?", { a: "De elleboog", b: "De schouder", c: "De pols" }, ["c"], { a: "De elleboog ligt aan het proximale uiteinde.", b: "Dit bot loopt niet tot de schouder." }),
      ], "De radius is het spaakbeen. Het distale uiteinde ligt bij de pols.", { hint: "Radius betekent ook de spaak van een wiel." }),
      replyRight: "Dus vlak boven mijn pols, aan de duimkant.", replyWrong: "Was dat nou het bot aan de duimkant?",
      remediation: {
        text: "De onderarm heeft twee botten. De radius heet in het Nederlands spaakbeen en ligt aan de duimzijde. De ulna heet ellepijp en ligt aan de pinkzijde.",
        task: task("Lees een andere zin uit het verslag: \"Het proximale uiteinde van de ulna is niet drukgevoelig.\"", [
          choice("ulna", "Waar kijk je dan?", { a: "Bij de elleboog, aan de pinkzijde", b: "Bij de pols, aan de duimzijde", c: "Bij de pols, aan de pinkzijde" }, ["a"], { b: "Dat is het distale uiteinde van de radius.", c: "De zijde klopt, maar proximaal ligt dichter bij de romp." }),
        ], "Het proximale uiteinde van de ellepijp ligt bij de elleboog."),
      },
      next: "r4",
    },
    {
      id: "r4", kind: "opdracht", buildingId: "skelet", objectiveId: "r4", title: "Robin wijst aan", practiceLabel: "Plek uit een verslag aanwijzen", critical: true,
      scene: "Robin leest de laatste regel voor: \"Schaafplek ter hoogte van de distale falanx van de wijsvinger, rechterhand.\" Je helpt de plek te vinden.",
      task: task("Vind de plek uit het verslag op de rechterhand.", [
        hotspot("kootje", "Tik op de distale falanx van de wijsvinger. Een falanx is een vingerkootje.", "hand.palm.R", ["hand.2.distalis.R"], {
          "hand.2.proximalis.R": "De goede vinger, maar dit kootje ligt het dichtst bij de romp.", "hand.2.media.R": "De goede vinger, maar dit is het middelste kootje.", "hand.3.distalis.R": "Dit is het eindkootje van de middelvinger.", "hand.1.distalis.R": "Dit is het eindkootje van de duim. De wijsvinger ligt ernaast.", "*": "Zoek eerst de vinger naast de duim en ga dan naar het uiteinde.",
        }, { critical: true }),
      ], "De distale falanx is het kootje dat het verst van de romp ligt: het topje van de vinger.", { hint: "Bepaal eerst de vinger, daarna het kootje." }),
      replyRight: "Het topje dus. Zo gewoon is het.", replyWrong: "Welk kootje ligt het verst van mijn romp?",
      remediation: {
        text: "Lees de zin in drie stappen: welke hand, welke vinger, welk kootje. Distaal betekent verder van de romp. Bij een vinger is dat het topje.",
        task: task("Probeer een andere plek op dezelfde hand.", [
          hotspot("kootje", "Tik op de proximale falanx van de ringvinger.", "hand.palm.R", ["hand.4.proximalis.R"], { "hand.meta.4.R": "Dit is een middenhandsbeen. Het eerste vingerkootje ligt er net na.", "hand.4.distalis.R": "Dit kootje ligt juist het verst van de romp.", "*": "De ringvinger ligt tussen middelvinger en pink. Kies het kootje het dichtst bij de handpalm." }),
        ], "Proximaal ligt dichter bij de romp, dus het eerste kootje na de handpalm."),
      },
      next: "r5",
    },
    {
      id: "r5", kind: "opdracht", buildingId: "plein", objectiveId: "r5", title: "Een spiekbriefje", practiceLabel: "Termen uitleggen",
      scene: "Robin maakt een klein spiekbriefje voor de volgende oefening.",
      task: task("Kies wat er op het briefje komt.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "Lateraal is altijd aan de kant van de kijker.", b: "Distaal is dichter bij de romp.", c: "Distaal is verder van de romp.", d: "Lateraal is verder van het midden van het lichaam." }, ["c", "d"], { a: "Lateraal gaat over het lichaam, niet over de plek waar jij staat.", b: "Dat is proximaal. Distaal is juist verder weg." }),
      ], "Distaal en proximaal lees je vanaf de romp, lateraal en mediaal vanaf het midden.", { hint: "Eén kaart gaat over de romp, de andere over het midden." }),
      replyRight: "Dit briefje houd ik.", replyWrong: "Dus vanaf waar reken ik?",
      remediation: {
        text: "Zoek bij elk richtingswoord eerst het vaste punt. Voor proximaal en distaal is dat de romp. Voor mediaal en lateraal is dat het midden van het lichaam.",
        task: task("Pas de woorden toe op het been.", [
          classify("been", "Kies per vergelijking het juiste woord.", { p: "Proximaal", d: "Distaal", l: "Lateraal", m: "Mediaal" }, { a: ["De knie ten opzichte van de enkel", "p"], b: ["De kleine teen ten opzichte van de grote teen", "l"], c: ["De enkel ten opzichte van de knie", "d"] }, { a: "De knie ligt dichter bij de romp.", b: "De kleine teen ligt verder van het midden.", c: "De enkel ligt verder van de romp." }),
        ], "Kies eerst het vaste punt en vergelijk dan de afstand."),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Robin kan weer lezen", scene: "Robin leest het verzonnen verslag nog eens hardop, nu zonder haperen, en loopt naar de halte." },
  ],
  summary: "De opdrachten gingen over een vast punt op de arm, vier richtingswoorden, een botnaam en de plek uit het verslag. Het verslag was verzonnen oefenmateriaal en er is geen diagnose gesteld.",
  alternative: "Je had ook eerst de hele zin kunnen vertalen en daarna pas het skelet erbij kunnen pakken.",
  sourceIds: ["bodyparts3d", "openstax-ap2e", "terminologia-anatomica"],
});

const card = "Voorlichtingskaart (verzonnen cijfers): \"Wij volgden 400 sporters gedurende één seizoen. 60 van hen kregen een letsel, ieder precies één. Van die letsels zat 45% in het been, 40% in arm of schouder en 15% in romp of hoofd.\"";
const lou = introduction({
  routeId: "procent-van-wat", title: "Procent van wat?", complaint: "Een voorlichtingskaart over letsels lezen", theme: "Taal en cijfers", level: 2, second: louB,
  requiredBuildings: ["skelet", "stat"],
  patient: { name: "Lou", age: 28, opening: "Op deze kaart staat dat 40% een letsel aan arm of schouder heeft. Moet bijna de helft van mijn team zich dan zorgen maken?" },
  objectives: [{ id: "l1", label: "Letsels aan een lichaamsdeel koppelen" }, { id: "l2", label: "De noemer kiezen" }, { id: "l3", label: "Het absolute aantal berekenen" }, { id: "l4", label: "Het aandeel van de hele groep" }, { id: "l5", label: "Kort uitleggen aan Lou" }],
  nodes: [
    {
      id: "l1", kind: "opdracht", buildingId: "skelet", objectiveId: "l1", title: "Waar hoort het bij?", practiceLabel: "Botten indelen",
      scene: "Achter op Lous kaart staan namen van botten. Lou wil weten bij welke groep van de kaart ze horen.",
      task: task("Deel de botten in volgens de groepen op de kaart.", [
        classify("groepen", "Leg elk bot bij de goede groep.", { arm: "Arm of schouder", been: "Been", romp: "Romp of hoofd" }, { a: ["[[Kuitbeen|Fibula]]", "been"], b: ["[[Sleutelbeen|Clavicula]]", "arm"], c: ["[[Borstbeen|Sternum]]", "romp"], d: ["[[Spaakbeen|Radius]]", "arm"] },
          { a: "Dit dunne bot ligt in het onderbeen.", b: "Dit bot hoort bij de schoudergordel.", c: "Dit bot ligt midden voor op de borst.", d: "Dit bot ligt in de onderarm, aan de duimzijde." }),
      ], "Het sleutelbeen hoort bij de schoudergordel en telt op deze kaart mee bij arm of schouder.", { mediaId: "skelet.voor", hint: "De schoudergordel bestaat uit sleutelbeen en schouderblad." }),
      replyRight: "Het sleutelbeen hoort dus bij de schouder.", replyWrong: "Waar zit dat bot ook alweer?",
      remediation: {
        text: "De schoudergordel verbindt de arm met de romp en bestaat uit sleutelbeen en schouderblad. De kaart telt die bij de arm.",
        task: task("Vind een bot van de schoudergordel.", [
          hotspot("gordel", "Tik op een bot van de schoudergordel, links of rechts.", "schouders.voor", [...sides(["clavicula"], "L"), ...sides(["clavicula"], "R"), ...sides(["scapula"], "L"), ...sides(["scapula"], "R")], { ...each(["humerus.L", "humerus.R"], "Dit is het opperarmbeen, van de arm zelf."), "*": "Zoek het langwerpige bot boven aan de borstkas of het platte bot erachter." }),
        ], "Sleutelbeen en schouderblad vormen samen de schoudergordel."),
      },
      next: "l2",
    },
    {
      id: "l2", kind: "opdracht", buildingId: "stat", objectiveId: "l2", title: "Honderd procent waarvan?", practiceLabel: "De noemer kiezen", critical: true,
      scene: "In het Statistiekatelier leg je de kaart onder een lamp. \"40% van wat eigenlijk?\" vraagt Lou.",
      task: task("Lees de kaart en zoek de groep waarover het percentage gaat.", [
        choice("noemer", "Kies de noemer die bij de 40% hoort.", { a: "Alle 400 gevolgde sporters", b: "De 60 sporters met een letsel", c: "Alle sporters in het land" }, ["b"], { a: "Op de kaart staat \"van die letsels\". Sporters zonder letsel tellen hier niet mee.", c: "De kaart gaat over één gevolgde groep, niet over het hele land." }, { critical: true }),
      ], "De noemer staat in de zin zelf: \"van die letsels\". Dat zijn er 60.", { context: card, hint: "Lees de zin met het percentage nog eens langzaam." }),
      replyRight: "Dus niet 40% van iedereen.", replyWrong: "Geldt dat dan voor mijn hele team?",
      remediation: {
        text: "Een percentage is een deel van een groep. Zoek steeds de woorden na \"van\". Ze vertellen welke groep samen honderd procent is.",
        task: task("Een andere verzonnen kaart zegt: \"Van de 200 wandelaars kregen er 20 een blaar. De helft van de blaren zat op de hiel.\"", [
          choice("helft", "De helft van welke groep is dit?", { a: "Van de 200 wandelaars", b: "Van de 180 wandelaars zonder blaar", c: "Van de 20 wandelaars met een blaar" }, ["c"], { a: "Er staat \"van de blaren\", niet \"van de wandelaars\".", b: "Wie geen blaar heeft, telt niet mee bij de blaren." }),
        ], "De helft slaat op de 20 blaren, dus op 10 wandelaars."),
      },
      next: "l3",
    },
    {
      id: "l3", kind: "opdracht", buildingId: "stat", objectiveId: "l3", title: "Van procent naar mensen", practiceLabel: "Absoluut aantal berekenen",
      scene: "\"Geef me liever gewoon een aantal,\" zegt Lou.",
      task: task("Reken het percentage om naar een aantal sporters.", [
        count("aantal", "Hoeveel gevolgde sporters hadden een letsel aan arm of schouder?", 24, "sporters", "Een heel getal, dus niet afronden.", { waarde: "Neem 40% van de groep met een letsel, niet van alle gevolgde sporters.", schaal: "Je zit een factor tien ernaast. 40% is 0,40.", "*": "Reken 0,40 × het aantal sporters met een letsel." }),
      ], "40% van 60 is 0,40 × 60 = 24 sporters.", { context: card, hint: "Vermenigvuldig de noemer met 0,40." }),
      replyRight: "24 mensen. Daar kan ik me iets bij voorstellen.", replyWrong: "Klopt dat aantal wel met de kaart?",
      remediation: {
        text: "Schrijf het percentage als decimaal getal en vermenigvuldig met de noemer. 10% van 60 is 6. Van daaruit kun je elk ander percentage controleren.",
        task: task("Gebruik dezelfde kaart voor een andere groep.", [
          count("romp", "Hoeveel sporters hadden een letsel aan romp of hoofd?", 9, "sporters", "Een heel getal, dus niet afronden.", { waarde: "Neem 15% van 60.", schaal: "15% is 0,15, niet 1,5.", "*": "Reken 0,15 × 60." }),
        ], "15% van 60 is 0,15 × 60 = 9 sporters.", { context: card }),
      },
      next: "l4",
    },
    {
      id: "l4", kind: "opdracht", buildingId: "stat", objectiveId: "l4", title: "Terug naar de hele groep", practiceLabel: "Aandeel van de hele groep",
      scene: "Lou denkt weer aan het team. \"Hoeveel van alle gevolgde sporters waren dat dan?\"",
      task: task("Zet de 24 sporters af tegen iedereen die is gevolgd.", [
        count("deel", "Welk percentage van alle gevolgde sporters kreeg een letsel aan arm of schouder?", 6, "%", "Een heel getal, dus niet afronden.", { waarde: "Deel 24 door alle gevolgde sporters. Dat zijn er 400.", schaal: "Vermenigvuldig de uitkomst van de deling met 100.", "*": "Reken 24 : 400 × 100." }),
      ], "24 : 400 = 0,06, dus 6%. Met een andere noemer krijg je een ander percentage voor dezelfde 24 sporters.", { context: card, hint: "De noemer is nu de hele gevolgde groep." }),
      replyRight: "6% klinkt heel anders dan 40%.", replyWrong: "Welke groep is nu honderd procent?",
      remediation: {
        text: "De teller blijft gelijk, de noemer verandert. Je deelt hetzelfde aantal mensen nu door de hele groep en niet meer door alleen de mensen met een letsel.",
        task: task("Een verzonnen vereniging heeft 200 wandelaars. 20 kregen een blaar, van wie 10 op de hiel.", [
          count("hiel", "Welk percentage van alle wandelaars had een blaar op de hiel?", 5, "%", "Een heel getal, dus niet afronden.", { waarde: "Neem alle 200 wandelaars als noemer.", schaal: "Vermenigvuldig de uitkomst van de deling met 100.", "*": "Reken 10 : 200 × 100." }),
        ], "10 : 200 = 0,05, dus 5% van alle wandelaars."),
      },
      next: "l5",
    },
    {
      id: "l5", kind: "opdracht", buildingId: "plein", objectiveId: "l5", title: "Een eerlijk berichtje", practiceLabel: "Cijfers uitleggen",
      scene: "Lou wil het team een kort bericht sturen, zonder iemand onnodig ongerust te maken.",
      task: task("Kies de zinnen voor het bericht.", [
        multi("kaarten", "Kies de twee zinnen die bij de kaart passen.", { a: "Van de 60 letsels zat 40% in arm of schouder: 24 sporters.", b: "Bijna de helft van alle sporters kreeg een letsel aan arm of schouder.", c: "Dat is 6% van alle 400 gevolgde sporters.", d: "Van ons eigen team krijgt dus precies 6% zo'n letsel." }, ["a", "c"], { b: "Hier is de noemer verwisseld. De 40% gaat over de letsels.", d: "De kaart beschrijft een andere groep. Voor jullie team is dat geen zekere voorspelling." }),
      ], "Noem bij een percentage altijd de groep en liefst ook het aantal. Een ander team kan andere cijfers hebben.", { context: card, hint: "Controleer bij elke zin welke groep honderd procent is." }),
      replyRight: "Zo klopt het en schrikt er niemand.", replyWrong: "Geldt dit ook precies voor ons?",
      remediation: {
        text: "Een goede zin noemt drie dingen: het aantal, de groep en waar de cijfers vandaan komen. Cijfers uit de ene groep zijn geen belofte voor een andere groep.",
        task: task("Lou schrijft een nieuwe zin over letsels aan het been.", [
          choice("zin", "Welke zin past bij de kaart?", { a: "45% van alle 400 sporters kreeg een letsel aan het been.", b: "Van de 60 gevolgde sporters met een letsel had 45% dat aan het been: 27 mensen.", c: "Wie sport, heeft 45% kans op een beenletsel." }, ["b"], { a: "De 45% gaat over de letsels, niet over alle sporters.", c: "De kaart gaat over een verdeling binnen de letsels, niet over de kans van één persoon." }),
        ], "Aantal, groep en percentage staan er allemaal in, en de noemer klopt.", { context: card }),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Lou verstuurt het bericht", scene: "Lou leest de twee zinnen hardop voor, drukt op verzenden en loopt naar de tram." },
  ],
  summary: "De opdrachten gingen over botten en de groepen op de kaart, en over de juiste noemer. 40% van de 60 letsels is 24 sporters, en dat is 6% van iedereen die is gevolgd. De cijfers zijn verzonnen voor dit voorbeeld.",
  alternative: "Je had ook eerst een tabel met alle aantallen kunnen maken en de percentages daarna kunnen uitrekenen.",
  sourceIds: ["bodyparts3d", "openstax-ap2e", "eigen-berekening"],
});

export const introductions: RouteDefinition[] = [noor, dani, jip, imani, robin, lou];
