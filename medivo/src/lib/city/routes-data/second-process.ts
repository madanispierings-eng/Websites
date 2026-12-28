import { chain, choice, classify, count, each, hotspot, multi, order, predict, task, type Second } from "./build";

/** Jip: dezelfde folder, nu over herstel van kleine schade en een overschot aan opbouw. */
export const jipB: Second = {
  nodes: [
    {
      id: "j1", kind: "opdracht", buildingId: "skelet", objectiveId: "j1", title: "De tweede plek in de folder", practiceLabel: "Bot aanwijzen",
      scene: "Op de achterkant van Jips folder staat nog een plek gemarkeerd, in het rechterscheenbeen.",
      task: task("Zoek het bot uit de folder op het skelet.", [
        hotspot("bot", "Tik op Jips rechter [[scheenbeen|tibia]].", "skelet.voor", ["tibia.R"], { "tibia.L": "Het juiste bot, maar aan Jips linkerkant. In vooraanzicht staat rechts van Jip links in beeld.", "fibula.R": "Dit is het dunne kuitbeen aan de buitenkant. Het gevraagde bot ligt ernaast.", "femur.R": "Dit bot ligt in het bovenbeen.", "*": "Zoek het dikke bot tussen knie en enkel, aan Jips rechterkant." }),
      ], "Het scheenbeen is het dikke, dragende bot van het onderbeen. Ook dit bot wordt steeds vernieuwd.", { hint: "In het onderbeen liggen twee botten. Je zoekt het dikste." }),
      replyRight: "Klopt, die stond achterop.", replyWrong: "Er liggen daar toch twee botten naast elkaar?",
      remediation: {
        text: "Bepaal eerst de zijde. Jip kijkt je aan, dus Jips rechterkant staat links in beeld. Kies daarna onder de knie het dikste van de twee botten.",
        task: task("Bekijk hetzelfde been van achteren.", [
          hotspot("bot", "Tik op Jips rechterscheenbeen in dit achteraanzicht.", "benen.achter", ["tibia.R"], { "tibia.L": "Van achteren gezien staat rechts van Jip ook rechts in beeld.", "fibula.R": "Dit is het dunne bot aan de buitenkant.", "*": "Zoek tussen knie en enkel." }),
        ], "Het scheenbeen ligt aan de binnenkant, het kuitbeen aan de buitenkant."),
      },
      next: "j2",
    },
    {
      id: "j2", kind: "opdracht", buildingId: "cel", objectiveId: "j2", title: "Wie zie je door de microscoop?", practiceLabel: "Botcellen herkennen",
      scene: "In het Celatelier krijgt Jip vier korte beschrijvingen van cellen die bij bot horen, zonder naam erbij.",
      task: task("Herken elke cel aan plaats, uiterlijk en werk.", [
        classify("cellen", "Leg elke beschrijving bij de goede cel.", { clast: "Osteoclast", blast: "Osteoblast", cyt: "[[Botcel|Osteocyt]]", stam: "Osteoprogenitorcel, een voorloper" }, {
          a: ["Ligt met soortgenoten op een rij op het oppervlak en zet collageen af.", "blast"], b: ["Kan zich nog delen en daarna uitgroeien tot een opbouwende cel.", "stam"], c: ["Is groot, heeft meerdere kernen en lost kalk en collageen op.", "clast"], d: ["Zit in een holte in het bot en heeft lange uitlopers door kanaaltjes.", "cyt"],
        }, { a: "Collageen afzetten is opbouwen.", b: "Deze cel is nog niet volledig gespecialiseerd.", c: "Kalk en collageen oplossen is afbreken.", d: "Deze cel is ingesloten geraakt en houdt via de uitlopers contact." }),
      ], "Osteoprogenitorcellen kunnen osteoblasten worden. Een deel van de osteoblasten raakt ingesloten en wordt osteocyt. Osteoclasten breken af.", { hint: "Let op de woorden afzetten, oplossen en uitlopers." }),
      replyRight: "Die met de uitlopers zit dus echt ín het bot.", replyWrong: "Hoe zie ik dan het verschil tussen bouwen en slopen?",
      remediation: {
        text: "Gebruik drie vragen. Hoeveel kernen heeft de cel? Ligt ze op het oppervlak of in het bot? Komt er materiaal bij of gaat er materiaal af?",
        task: task("Je ziet een rij cellen met elk één kern. Onder de rij ligt een verse laag matrix die nog niet verkalkt is.", [
          choice("rij", "Welke cellen zijn dit?", { a: "Osteoblasten", b: "Osteoclasten", c: "Osteocyten" }, ["a"], { b: "Osteoclasten hebben meerdere kernen en laten een put achter.", c: "Osteocyten liggen los van elkaar in het bot." }),
        ], "Een rij cellen op een verse laag matrix hoort bij osteoblasten."),
      },
      next: "j3",
    },
    {
      id: "j3", kind: "opdracht", buildingId: "cel", objectiveId: "j3", title: "Een klein beschadigd stukje", practiceLabel: "Volgorde van vernieuwing",
      scene: "\"Hoe weet bot dan waar het moet beginnen?\" vraagt Jip. Je kiest een heel klein beschadigd stukje als voorbeeld.",
      task: task("Zet het herstel van dit stukje bot op volgorde.", [
        order("herstel", "Orden van begin naar eind.", { a: "Osteoclasten lossen het beschadigde stukje op.", b: "Osteoblasten komen op de lege plek af en vullen die.", c: "Osteocyten merken de schade op en geven een signaal.", d: "Voorlopers uit het bloed smelten samen tot osteoclasten." }, chain("c", "d", "a", "b"),
          { "c>d": "Zonder signaal weten andere cellen niet waar ze nodig zijn.", "d>a": "Eerst moeten er osteoclasten zijn, dan kunnen ze oplossen.", "a>b": "De lege plek ontstaat pas nadat het oude bot is opgelost." }),
      ], "Osteocyten geven het signaal, osteoclasten ruimen op en osteoblasten vullen de plek.", { hint: "Begin bij de cellen die al in het bot zitten." }),
      replyRight: "Dus het bot merkt het zelf op.", replyWrong: "Wie geeft dan het startsein?",
      remediation: {
        text: "Denk aan een losse stoeptegel. Eerst meldt iemand de plek, dan komt de ploeg die de oude tegel weghaalt en daarna pas de ploeg die een nieuwe legt.",
        task: task("De put is schoon en de osteoclasten verdwijnen.", [
          choice("hierna", "Wat gebeurt er nu eerst?", { a: "De put verkalkt vanzelf dicht.", b: "Osteocyten lossen de randen verder op.", c: "Osteoblasten zetten nieuwe matrix af." }, ["c"], { a: "Er moet eerst matrix zijn waarin kalk kan neerslaan.", b: "Oplossen is vooral het werk van osteoclasten, en die stap is klaar." }),
        ], "Na het opruimen zetten osteoblasten nieuwe matrix af. Daarna verkalkt die."),
      },
      next: "j4",
    },
    {
      id: "j4", kind: "opdracht", buildingId: "cel", objectiveId: "j4", title: "Als er extra gebouwd wordt", practiceLabel: "Evenwicht voorspellen",
      scene: "Jip draait de vraag om: wat als er juist meer gebouwd wordt? Je maakt er een gedachte-experiment van.",
      task: task("In dit gedachte-experiment werken osteoblasten maandenlang harder. Osteoclasten blijven precies even actief.", [
        predict("maanden", "Voorspel wat er na enkele maanden is veranderd.", { a: ["Hoeveelheid bot die per week wordt afgebroken", "same"], b: ["Totale hoeveelheid bot", "up"], c: ["Hoeveelheid nieuwe botmatrix per week", "up"] },
          { a: "De osteoclasten bleven volgens het gegeven even actief.", b: "Er gaat evenveel weg en er komt meer bij. Het totaal stijgt.", c: "Osteoblasten maken de matrix. Werken ze harder, dan komt er meer bij." }),
      ], "Blijft de afbraak gelijk en stijgt de opbouw, dan neemt de totale hoeveelheid bot toe.", { hint: "Lees eerst na welke cellen niet veranderen." }),
      replyRight: "Dan wordt het dus steviger, in dit voorbeeld.", replyWrong: "Als er meer bij komt, gaat er dan ook meer weg?",
      remediation: {
        text: "Schrijf twee getallen op: wat er per week bij komt en wat eraf gaat. Het verschil bepaalt of het totaal stijgt of daalt.",
        task: task("Stel nu dat er per week 3 delen bot bij komen en 5 delen af gaan. Eerst was dat allebei 2 delen.", [
          choice("totaal", "Wat gebeurt er met de totale hoeveelheid bot?", { a: "Die neemt af.", b: "Die blijft gelijk.", c: "Die neemt toe, want er wordt meer gebouwd." }, ["a"], { b: "Gelijk blijft het alleen als er evenveel bij komt als eraf gaat.", c: "Er wordt meer gebouwd, maar er gaat nog meer af." }),
        ], "Er gaat meer af dan er bij komt. Het totaal daalt dus, ook al wordt er harder gebouwd."),
      },
      next: "j5",
    },
    {
      id: "j5", kind: "opdracht", buildingId: "plein", objectiveId: "j5", title: "Een vraag van een huisgenoot", practiceLabel: "Botvernieuwing uitleggen",
      scene: "Een huisgenoot vraagt Jip waar die folder over gaat.",
      task: task("Geef Jip twee kaarten.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "Osteocyten drijven los rond in het bloed.", b: "Osteoclasten ruimen oud bot op, osteoblasten maken nieuw bot.", c: "Ook bij volwassenen gaat dit steeds door.", d: "Als afbraak en opbouw gelijk zijn, verdwijnt het bot langzaam." }, ["b", "c"], { a: "Osteocyten zitten in kleine holtes in het bot.", d: "Bij gelijke afbraak en opbouw blijft de hoeveelheid ongeveer gelijk." }),
      ], "Afbraak en opbouw wisselen elkaar het hele leven af.", { hint: "Eén kaart gaat over wie het doet, de andere over hoelang." }),
      replyRight: "Dat snapt mijn huisgenoot ook.", replyWrong: "Dus wie doet wat?",
      remediation: {
        text: "Vraag je bij elke gebeurtenis af of er bot bij komt of af gaat. Zo weet je meteen welke cellen aan het werk zijn.",
        task: task("Verdeel de gebeurtenissen.", [
          classify("kant", "Hoort dit bij afbraak of bij opbouw?", { af: "Afbraak", op: "Opbouw" }, { a: ["Er wordt collageen afgezet.", "op"], b: ["Er ontstaat een put in het oppervlak.", "af"], c: ["Kalk komt vrij uit het bot.", "af"], d: ["Verse matrix verkalkt.", "op"] }, { a: "Collageen is een bouwstof van de matrix.", b: "Een put betekent dat er materiaal weg is.", c: "Dat gebeurt als bot wordt opgelost.", d: "De nieuwe laag wordt daarmee hard." }),
        ], "Collageen afzetten en verkalken horen bij opbouw. Een put en vrijkomende kalk horen bij afbraak."),
      },
      next: "einde",
    },
  ],
  summary: "In deze versie gaat het over een ander bot en over het herstel van een klein beschadigd stukje. De opdrachten gaan over het uiterlijk van botcellen, het startsein voor vernieuwing en een evenwicht dat de andere kant op verschuift. Jip heeft geen klacht en er wordt geen diagnose gesteld.",
  alternative: "Je had ook eerst de volgorde van het herstel kunnen bespreken en daarna pas de cellen kunnen benoemen.",
};

/** Imani: hetzelfde principe, nu met glucose in plaats van calcium. */
export const imaniB: Second = {
  nodes: [
    {
      id: "i1", kind: "opdracht", buildingId: "skelet", objectiveId: "i1", title: "Wat bot nog meer doet", practiceLabel: "Taken van het skelet",
      scene: "Imani legt haar hand op het heupbeen van het skelet. \"Calcium bewaren, dat had ik gelezen. Doet bot nog meer?\"",
      task: task("Het skelet heeft ook taken die je van buiten niet ziet.", [
        multi("taken", "Kies de drie taken die bij het skelet horen.", { a: "Bloedcellen maken in het rode beenmerg", b: "Zuurstof opnemen uit de lucht", c: "Fosfaat opslaan", d: "Spieren een aanhechting geven", e: "Voedsel verteren" }, ["a", "c", "d"], { b: "Zuurstof opnemen gebeurt in de longen.", e: "Voedsel verteren gebeurt in het maag-darmkanaal.", "mist:a": "Binnen in bepaalde botten ontstaan bloedcellen. Die taak hoort er ook bij." }),
      ], "In het rode beenmerg ontstaan bloedcellen. Bot slaat naast calcium ook fosfaat op en geeft spieren houvast om te kunnen bewegen.", { mediaId: "skelet.voor", hint: "Eén van de taken speelt zich af binnen in het bot." }),
      replyRight: "Dus zelfs mijn bloedcellen komen daarvandaan.", replyWrong: "Wat zit er dan binnen in zo'n bot?",
      remediation: {
        text: "Bot is niet overal massief. In de holtes ligt beenmerg. Bij volwassenen vind je rood beenmerg vooral in het bekken, de wervels, het borstbeen en de ribben.",
        task: task("Imani wil weten waar bloedcellen ontstaan.", [
          choice("merg", "Welk weefsel maakt de bloedcellen?", { a: "Gewrichtskraakbeen", b: "Rood beenmerg", c: "Het botvlies" }, ["b"], { a: "Dat maakt het uiteinde van een bot glad.", c: "Dat is de laag om het bot heen." }),
        ], "Rood beenmerg maakt rode bloedcellen, witte bloedcellen en bloedplaatjes."),
      },
      next: "i2",
    },
    {
      id: "i2", kind: "opdracht", buildingId: "fysio", objectiveId: "i2", title: "Dezelfde kring, een andere stof", practiceLabel: "Onderdelen van een regelkring",
      scene: "In de Fysiologiecentrale zet je een regelkring klaar voor glucose, een suiker in het bloed. \"Werkt dat op dezelfde manier als bij calcium?\" vraagt Imani.",
      task: task("Vul de regelkring in voor glucose na een maaltijd.", [
        classify("rollen", "Geef elk onderdeel zijn rol.", { grootheid: "Wat constant blijft", meter: "Wie meet", signaal: "Het signaal", uitvoer: "Wie uitvoert" }, { a: ["Insuline", "signaal"], b: ["Spiercellen, vetcellen en lever", "uitvoer"], c: ["Bètacellen in de [[alvleesklier|pancreas]]", "meter"], d: ["Glucose in het bloed", "grootheid"] },
          { a: "Dit hormoon brengt een boodschap over via het bloed.", b: "Deze cellen reageren op het hormoon.", c: "Deze cellen merken dat er meer glucose langskomt en geven daarop een hormoon af.", d: "Hier draait de hele regeling om." }),
      ], "De bètacellen meten de glucose en geven insuline af. Spiercellen, vetcellen en lever voeren de opdracht uit.", { hint: "Zoek eerst het hormoon." }),
      replyRight: "Dus alleen de namen zijn anders.", replyWrong: "Wie merkt dan dat ik net gegeten heb?",
      remediation: {
        text: "Geef elk onderdeel een zin. Dit wil je constant houden. Deze meet dat. Dit geeft de boodschap door. Deze voert uit. Past de zin niet, dan is het een andere rol.",
        task: task("Zintuigcellen in de halsslagader meten de bloeddruk. De hersenstam stuurt daarna zenuwprikkels naar het hart.", [
          choice("prikkel", "Welke rol hebben die zenuwprikkels?", { a: "Ze zijn de grootheid die constant blijft.", b: "Ze meten.", c: "Ze zijn het signaal." }, ["c"], { a: "De bloeddruk is hier de geregelde grootheid.", b: "Het meten gebeurt in de wand van de halsslagader." }),
        ], "Een signaal kan een hormoon zijn, maar ook een zenuwprikkel."),
      },
      next: "i3",
    },
    {
      id: "i3", kind: "opdracht", buildingId: "fysio", objectiveId: "i3", title: "Na de maaltijd", practiceLabel: "Reactie voorspellen",
      scene: "Je zet in het model de glucose in het bloed iets hoger, zoals na het eten. Imani doet eerst zelf een voorspelling.",
      task: task("De glucose in het bloed stijgt na een maaltijd. De regelkring werkt normaal.", [
        predict("reactie", "Voorspel de reactie in de tijd daarna.", { a: ["Afgifte van glucose door de lever", "down"], b: ["Afgifte van insuline", "up"], c: ["Opname van glucose door spier- en vetcellen", "up"] },
          { a: "Er is al genoeg glucose in het bloed. Insuline remt daarom de afgifte door de lever.", b: "De bètacellen reageren op een stijging met meer insuline.", c: "Insuline zorgt dat deze cellen meer glucose opnemen." }),
      ], "Bij een stijging komt er meer insuline. Spier- en vetcellen nemen dan meer glucose op en de lever geeft minder af.", { hint: "Niet elke pijl gaat omhoog. Wat brengt de glucose weer omlaag?" }),
      replyRight: "Dus de ene gaat omhoog en de andere juist omlaag.", replyWrong: "Zou mijn lever er dan nog meer bij doen?",
      remediation: {
        text: "Het doel is een lagere glucose. Dat kan op twee manieren: er gaat meer glucose uit het bloed, of er komt minder glucose bij.",
        task: task("Draai het voorbeeld om: Imani heeft een nacht niet gegeten en de glucose zakt licht. Glucagon is een hormoon dat de lever glucose laat afgeven.", [
          predict("omgekeerd", "Voorspel de reactie van de regelkring.", { a: ["Afgifte van glucagon", "up"], b: ["Afgifte van insuline", "down"] }, { a: "Dit hormoon brengt de glucose omhoog en is nu nodig.", b: "Insuline brengt de glucose omlaag. Dat is nu niet nodig." }),
        ], "Bij een daling stijgt glucagon en daalt insuline."),
      },
      next: "i4",
    },
    {
      id: "i4", kind: "opdracht", buildingId: "fysio", objectiveId: "i4", title: "Van eten naar evenwicht", practiceLabel: "Volgorde in de regelkring",
      scene: "\"En hoe komt het dan weer tot rust?\" vraagt Imani.",
      task: task("Zet de regelkring op volgorde, vanaf het moment dat de glucose stijgt.", [
        order("kring", "Orden van begin naar eind.", { a: "De glucose in het bloed daalt weer.", b: "De alvleesklier geeft meer insuline af.", c: "De afgifte van insuline neemt weer af.", d: "De glucose in het bloed stijgt.", e: "Spier- en vetcellen nemen meer glucose op." }, chain("d", "b", "e", "a", "c"),
          { "d>b": "De stijging is de aanleiding voor het signaal.", "b>e": "Deze cellen nemen pas meer op als het hormoon er is.", "e>a": "De daling is het gevolg van de opname.", "a>c": "Het signaal neemt af doordat de glucose weer gedaald is." }),
      ], "De daling die insuline veroorzaakt, remt de afgifte van insuline weer. Ook dit is negatieve terugkoppeling.", { hint: "Begin met de verandering en eindig met het signaal dat afneemt." }),
      replyRight: "Zo komt het vanzelf weer tot rust.", replyWrong: "Blijft die insuline dan niet gewoon stijgen?",
      remediation: {
        text: "Zoek eerst de verandering, dan het signaal, dan de uitvoering en dan het resultaat. Het resultaat bepaalt of het signaal nog nodig is.",
        task: task("Een uur na de maaltijd is de glucose bijna terug op het oude niveau.", [
          choice("minder", "Waarom maken de bètacellen nu minder insuline?", { a: "Omdat ze minder glucose meten.", b: "Omdat de spieren een stophormoon sturen.", c: "Omdat alle insuline in de lever is opgeslagen." }, ["a"], { b: "In deze kring is de glucose zelf het stopteken.", c: "De lever is geen voorraad voor insuline." }),
        ], "De bètacellen volgen de glucose. Daalt die, dan daalt ook de afgifte van insuline."),
      },
      next: "i5",
    },
    {
      id: "i5", kind: "opdracht", buildingId: "plein", objectiveId: "i5", title: "Wat neem je mee?", practiceLabel: "Regelkring uitleggen",
      scene: "Imani wil het principe ook bij andere stoffen kunnen gebruiken.",
      task: task("Kies de uitleg voor Imani.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "Een regelkring meet steeds en stuurt bij.", b: "Een regelkring werkt alleen als je ziek bent.", c: "Is de waarde hersteld, dan neemt het signaal af.", d: "Insuline laat de glucose in het bloed stijgen." }, ["a", "c"], { b: "Regelkringen werken de hele dag, juist ook als je gezond bent.", d: "Insuline brengt de glucose omlaag." }),
      ], "Meten, bijsturen en weer afremmen: dat patroon komt bij veel stoffen in het lichaam terug.", { hint: "Eén kaart gaat over het begin van de kring, de andere over het einde." }),
      replyRight: "Dat patroon herken ik nu overal.", replyWrong: "Wanneer stopt zo'n kring dan?",
      remediation: {
        text: "Kijk bij elk voorbeeld naar het resultaat. Brengt het de waarde terug, dan is het negatieve terugkoppeling. Maakt het de verandering groter, dan is het positieve terugkoppeling.",
        task: task("Verdeel de voorbeelden.", [
          classify("richting", "Werkt de reactie de verandering tegen, of versterkt ze die?", { tegen: "Werkt tegen", mee: "Versterkt" }, { a: ["Weeën maken oxytocine vrij, en oxytocine maakt de weeën sterker.", "mee"], b: ["Je krijgt het koud en gaat rillen.", "tegen"], c: ["De glucose stijgt en er komt meer insuline.", "tegen"] }, { a: "Elke wee zorgt voor een sterkere volgende wee.", b: "Rillen levert warmte op.", c: "Insuline brengt de glucose weer omlaag." }),
        ], "Rillen en insuline herstellen de waarde. Bij weeën versterkt de reactie zichzelf tot de geboorte."),
      },
      next: "einde",
    },
  ],
  summary: "In deze versie past Imani het principe toe op een andere stof dan calcium. De opdrachten gaan over andere taken van het skelet, de rollen in een nieuwe regelkring, de reactie op een maaltijd en hoe die reactie weer tot rust komt. Imani heeft geen klacht en er wordt geen diagnose gesteld.",
  alternative: "Je had ook met de temperatuur van het lichaam kunnen beginnen. De rollen in de kring zijn dan dezelfde.",
};

const THUMB = ["hand.meta.1.L", "hand.1.proximalis.L", "hand.1.distalis.L"];

/** Robin: een ander verzonnen verslag, over het been, met andere richtingswoorden. */
export const robinB: Second = {
  nodes: [
    {
      id: "r1", kind: "opdracht", buildingId: "skelet", objectiveId: "r1", title: "De arm van achteren", practiceLabel: "Duimzijde vinden",
      scene: "Bij Robins tweede verzonnen verslag hoort een beeld van een linkerarm, van achteren gezien. \"Nu lijkt alles omgedraaid.\"",
      task: task("Bekijk de linkerarm van achteren, in de standaardhouding.", [
        hotspot("duim", "Tik op een bot van de duim.", "arm.achter.L", THUMB, { "*": "De duim wijkt af van de andere vingers en ligt aan de buitenkant van het lichaam." }),
        hotspot("onderarm", "Tik op het onderarmsbot aan de andere kant, dus aan de pinkzijde.", "arm.achter.L", ["ulna.L"], { "radius.L": "Dit bot loopt juist naar de duim.", "humerus.L": "Dit bot ligt in de bovenarm.", "*": "Zoek tussen elleboog en pols en kies het bot dat naar de pink loopt." }),
      ], "De duim wijst de zijde aan, ook van achteren. Aan de pinkzijde ligt de [[ellepijp|ulna]], die bij de elleboog als een punt uitsteekt.", { hint: "Zoek eerst de duim. De pink zit aan de andere kant." }),
      replyRight: "Dus ook van achteren begin ik bij de duim.", replyWrong: "Zit de pink nu aan de binnenkant of de buitenkant?",
      remediation: {
        text: "De hand draait mee met de arm, dus de vingers blijven een vast houvast. Zoek de duim met twee kootjes. Helemaal aan de andere kant zit de pink.",
        task: task("Bekijk nu de palm van dezelfde linkerhand.", [
          hotspot("pink", "Tik op een bot van de pink.", "hand.palm.L", ["hand.meta.5.L", "hand.5.proximalis.L", "hand.5.media.L", "hand.5.distalis.L"], { ...each(THUMB, "Dit hoort bij de duim. De pink zit aan de andere kant."), "*": "Tel vanaf de duim. De pink is de vijfde vinger." }),
        ], "De pink is de vijfde vinger en ligt tegenover de duimzijde."),
      },
      next: "r2",
    },
    {
      id: "r2", kind: "opdracht", buildingId: "taal", objectiveId: "r2", title: "Vier andere richtingen", practiceLabel: "Richtingswoorden",
      scene: "In de Medische bibliotheek trek je een andere la open. Deze richtingswoorden gebruik je vooral voor hoofd en romp.",
      task: task("Vertaal de richtingswoorden voor hoofd en romp.", [
        classify("woorden", "Leg elk woord bij de goede betekenis.", { voor: "Meer naar voren", achter: "Meer naar achteren", boven: "Meer naar boven", onder: "Meer naar onderen" }, { a: ["Inferior", "onder"], b: ["Anterior", "voor"], c: ["Superior", "boven"], d: ["Posterior", "achter"] },
          { a: "Dit is de tegenhanger van superior.", b: "Ante betekent voor.", c: "Super betekent boven.", d: "Post betekent na of achter." }),
      ], "Anterior en posterior gaan over voor en achter. Superior en inferior gaan over boven en onder.", { hint: "Denk aan woorden als superieur en postnataal." }),
      replyRight: "Dan ken ik er nu acht.", replyWrong: "Ante was toch voor en post was na?",
      remediation: {
        text: "Werk weer met twee paren. Anterior en posterior lees je van de borst naar de rug. Superior en inferior lees je van het hoofd naar de voeten.",
        task: task("Vergelijk twee botten van de romp.", [
          choice("borstbeen", "Hoe ligt het borstbeen ten opzichte van de wervelkolom?", { a: "Posterior", b: "Inferior", c: "Anterior" }, ["c"], { a: "Dan zou het borstbeen achter de wervelkolom liggen.", b: "Dat woord gaat over onder. Het gaat hier om voor en achter." }),
        ], "Het borstbeen ligt voor de wervelkolom, dus anterior."),
      },
      next: "r3",
    },
    {
      id: "r3", kind: "opdracht", buildingId: "taal", objectiveId: "r3", title: "Een naam uit het tweede verslag", practiceLabel: "Botnaam vertalen",
      scene: "In het tweede verzonnen verslag staat: \"Drukgevoelig aan het distale uiteinde van de fibula.\"",
      task: task("Vertaal de botnaam uit deze zin.", [
        { id: "naam", kind: "text", prompt: "Typ de Nederlandse naam van de fibula.", accepted: ["kuitbeen", "het kuitbeen", "kuitbeen (fibula)"], placeholder: "Nederlandse naam", errors: { scheenbeen: "Het scheenbeen is de tibia. Dat is het dikke bot ernaast.", "het scheenbeen": "Het scheenbeen is de tibia. Dat is het dikke bot ernaast.", dijbeen: "Het dijbeen is het femur. Dat ligt in het bovenbeen.", "*": "Het gaat om het dunne bot aan de buitenkant van het onderbeen." } },
        choice("plek", "Welk gewricht ligt het dichtst bij het distale uiteinde van dit bot?", { a: "De enkel", b: "De knie", c: "De heup" }, ["a"], { b: "De knie ligt vlak bij het proximale uiteinde.", c: "Dit bot loopt niet tot de heup." }),
      ], "De fibula is het kuitbeen. Het distale uiteinde vormt de buitenste enkelknobbel.", { hint: "Het bot ligt in het onderbeen, aan de buitenkant." }),
      replyRight: "Dus bij die knobbel aan de buitenkant.", replyWrong: "Was dat nou het dikke of het dunne bot?",
      remediation: {
        text: "Het onderbeen heeft twee botten. De tibia heet in het Nederlands scheenbeen: dik en aan de binnenkant. De fibula heet kuitbeen: dun en aan de buitenkant.",
        task: task("Lees een andere zin uit het verslag: \"Het proximale uiteinde van de tibia is niet drukgevoelig.\"", [
          choice("tibia", "Waar kijk je dan?", { a: "Bij de enkel, op het dunne bot", b: "Bij de knie, op het dikke bot", c: "Bij de enkel, op het dikke bot" }, ["b"], { a: "Dat is het distale uiteinde van de fibula.", c: "Het bot klopt, maar proximaal ligt dichter bij de romp." }),
        ], "Het proximale uiteinde van het scheenbeen ligt bij de knie."),
      },
      next: "r4",
    },
    {
      id: "r4", kind: "opdracht", buildingId: "skelet", objectiveId: "r4", title: "De regel over de voet", practiceLabel: "Plek uit een verslag aanwijzen", critical: true,
      scene: "Robin leest de laatste regel voor: \"Blaar ter hoogte van de proximale falanx van de kleine teen, rechtervoet.\" Je helpt de plek te vinden.",
      task: task("Vind de plek uit het verslag op de rechtervoet.", [
        hotspot("kootje", "Tik op de proximale falanx van de kleine teen. Een falanx is ook in de voet een kootje.", "voet.boven.R", ["voet.5.proximalis.R"], {
          "voet.5.media.R": "De goede teen, maar dit is het middelste kootje.", "voet.5.distalis.R": "De goede teen, maar dit kootje ligt het verst van de romp.", "voet.meta.5.R": "Dit is het middenvoetsbeen. Het eerste kootje ligt er net na.", "voet.4.proximalis.R": "Dit is het goede kootje van de vierde teen.", "voet.1.proximalis.R": "Dit is het goede kootje, maar van de grote teen.", "*": "Zoek eerst de buitenste teen en ga dan naar het kootje het dichtst bij de middenvoet.",
        }, { critical: true }),
      ], "De proximale falanx is het kootje dat het dichtst bij de romp ligt: het eerste na de middenvoet.", { hint: "Bepaal eerst de teen, daarna het kootje." }),
      replyRight: "Vlak na de middenvoet dus.", replyWrong: "Welk kootje ligt het dichtst bij mijn romp?",
      remediation: {
        text: "Lees de zin in drie stappen: welke voet, welke teen, welk kootje. Proximaal betekent dichter bij de romp. Bij een teen is dat het kootje dat aan de middenvoet vastzit.",
        task: task("Probeer een andere plek op dezelfde voet.", [
          hotspot("kootje", "Tik op de distale falanx van de grote teen.", "voet.boven.R", ["voet.1.distalis.R"], { "voet.1.proximalis.R": "De goede teen, maar dit kootje ligt het dichtst bij de romp.", "voet.meta.1.R": "Dit is het middenvoetsbeen.", "*": "Zoek de dikste teen en kies het laatste kootje." }),
        ], "Distaal ligt verder van de romp, dus het topje van de teen."),
      },
      next: "r5",
    },
    {
      id: "r5", kind: "opdracht", buildingId: "plein", objectiveId: "r5", title: "Het briefje aanvullen", practiceLabel: "Termen uitleggen",
      scene: "Robin wil de achterkant van het spiekbriefje ook vullen.",
      task: task("Kies wat er op het briefje komt.", [
        multi("kaarten", "Kies de twee kaarten die samen kloppen.", { a: "Proximaal is dichter bij de romp.", b: "Anterior is aan de kant van de rug.", c: "Superior betekent verder van het hoofd.", d: "Mediaal is dichter bij het midden van het lichaam." }, ["a", "d"], { b: "Anterior is juist aan de voorkant. De rugkant heet posterior.", c: "Superior is naar boven, dus dichter bij het hoofd." }),
      ], "Proximaal lees je vanaf de romp, mediaal vanaf het midden, anterior en superior vanaf voorkant en hoofd.", { hint: "Eén kaart gaat over een arm of been, de andere over het midden." }),
      replyRight: "Het briefje is vol.", replyWrong: "Welk vast punt hoort bij welk woord?",
      remediation: {
        text: "Zet eerst het vaste punt erbij: de romp voor proximaal en distaal, het midden voor mediaal en lateraal. Vergelijk daarna wat dichterbij ligt.",
        task: task("Pas de woorden toe op de arm, met de handpalm naar voren.", [
          classify("arm", "Kies per vergelijking het juiste woord.", { p: "Proximaal", d: "Distaal", l: "Lateraal", m: "Mediaal" }, { a: ["De pink ten opzichte van de duim", "m"], b: ["De hand ten opzichte van de onderarm", "d"], c: ["De schouder ten opzichte van de elleboog", "p"] }, { a: "Met de handpalm naar voren ligt de pink dichter bij het lichaam.", b: "De hand ligt verder van de romp.", c: "De schouder ligt dichter bij de romp." }),
        ], "Kies eerst het vaste punt en vergelijk dan de afstand."),
      },
      next: "einde",
    },
  ],
  summary: "In deze versie leest Robin een tweede verzonnen verslag, dat vooral over het been gaat. De opdrachten gaan over een arm van achteren gezien, vier andere richtingswoorden, een andere botnaam en een plek op de voet. Er wordt geen diagnose gesteld.",
  alternative: "Je had ook eerst alle Latijnse woorden kunnen onderstrepen en ze daarna één voor één kunnen vertalen.",
};

const card = "Voorlichtingskaart, tweede uitgave (verzonnen cijfers): \"Wij volgden 500 sporters gedurende één seizoen. 10% van hen kreeg een letsel, ieder precies één. Van die letsels zat 36% in het been, 40% in arm of schouder en 24% in romp of hoofd.\"";

/** Lou: een andere kaart met andere aantallen; eerst van procent naar groep, dan pas het deel daarvan. */
export const louB: Second = {
  nodes: [
    {
      id: "l1", kind: "opdracht", buildingId: "skelet", objectiveId: "l1", title: "Vier andere botten", practiceLabel: "Botten indelen",
      scene: "Lou heeft ook een tweede uitgave van de kaart, met een ander onderzoek. Achterop staan weer namen van botten.",
      task: task("Deel de botten in volgens de groepen op de kaart.", [
        classify("groepen", "Leg elk bot bij de goede groep.", { arm: "Arm of schouder", been: "Been", romp: "Romp of hoofd" }, { a: ["[[Schouderblad|Scapula]]", "arm"], b: ["[[Onderkaak|Mandibula]]", "romp"], c: ["[[Knieschijf|Patella]]", "been"], d: ["[[Rib|Costa]]", "romp"] },
          { a: "Dit platte bot hoort bij de schoudergordel.", b: "Dit bot hoort bij het hoofd.", c: "Dit bot ligt voor de knie.", d: "De ribben vormen de borstkas en horen dus bij de romp." }),
      ], "Het schouderblad ligt tegen de romp aan, maar hoort bij de schoudergordel en telt mee bij arm of schouder.", { mediaId: "skelet.achter", hint: "Eén van deze botten ligt op de rug, maar beweegt mee met de arm." }),
      replyRight: "Het schouderblad had ik bij de rug gezet.", replyWrong: "Hoort alles op mijn rug bij de romp?",
      remediation: {
        text: "Kijk niet alleen naar de plek, maar ook naar wat meebeweegt. Schouderblad en sleutelbeen bewegen mee met de arm. De ribben horen bij de romp.",
        task: task("Zoek dat bot op een beeld van achteren.", [
          hotspot("blad", "Tik op een schouderblad, links of rechts.", "schouders.achter", ["scapula.L", "scapula.R"], { ...each(["clavicula.L", "clavicula.R"], "Dit is het sleutelbeen. Dat hoort ook bij de schoudergordel, maar het schouderblad is groter en plat."), "*": "Zoek het grote platte, driehoekige bot boven op de ribben." }),
        ], "Het schouderblad ligt over de ribben heen en hoort bij de schoudergordel."),
      },
      next: "l2",
    },
    {
      id: "l2", kind: "opdracht", buildingId: "stat", objectiveId: "l2", title: "Twee percentages op één kaart", practiceLabel: "De noemer kiezen", critical: true,
      scene: "In het Statistiekatelier leg je de tweede kaart onder de lamp. \"Er staan twee soorten procenten op,\" zegt Lou. \"Waar hoort die 10% bij?\"",
      task: task("Lees de kaart en zoek de groep waarover het eerste percentage gaat.", [
        choice("noemer", "Kies de noemer die bij de 10% hoort.", { a: "De sporters met een letsel", b: "De sporters met een letsel aan arm of schouder", c: "Alle 500 gevolgde sporters" }, ["c"], { a: "Dat is juist de groep die uit deze berekening komt. De zin gaat over iedereen die gevolgd is.", b: "Die groep komt pas in de volgende zin van de kaart." }, { critical: true }),
      ], "\"Van hen\" verwijst naar de 500 gevolgde sporters. De andere percentages gaan over de letsels.", { context: card, hint: "Zoek naar wie \"van hen\" verwijst." }),
      replyRight: "Dus elk percentage heeft zijn eigen groep.", replyWrong: "Gaan die percentages dan niet allemaal over dezelfde mensen?",
      remediation: {
        text: "Lees elke zin apart en zoek het verwijswoord. \"Van hen\" en \"van die letsels\" wijzen naar verschillende groepen. Pas daarna ga je rekenen.",
        task: task("Een andere verzonnen kaart zegt: \"20% van de 300 zwemmers kreeg oorklachten. Een kwart van die zwemmers ging naar de huisarts.\"", [
          choice("kwart", "Een kwart van welke groep is dit?", { a: "Van alle 300 zwemmers", b: "Van de zwemmers met oorklachten", c: "Van de zwemmers zonder oorklachten" }, ["b"], { a: "\"Die zwemmers\" verwijst naar de groep uit de zin ervoor.", c: "Over hen zegt de tweede zin niets." }),
        ], "Het kwart gaat over de 60 zwemmers met oorklachten, dus over 15 mensen."),
      },
      next: "l3",
    },
    {
      id: "l3", kind: "opdracht", buildingId: "stat", objectiveId: "l3", title: "In twee stappen naar een aantal", practiceLabel: "Absoluut aantal berekenen",
      scene: "\"Er staat nergens hoeveel letsels het waren,\" merkt Lou op.",
      task: task("Reken eerst uit hoeveel sporters een letsel kregen en neem daarna het gevraagde deel.", [
        count("aantal", "Hoeveel gevolgde sporters hadden een letsel aan arm of schouder?", 20, "sporters", "Een heel getal, dus niet afronden.", { waarde: "Bereken eerst 10% van 500. Neem daarna 40% van die uitkomst.", schaal: "Je zit een factor tien ernaast. De 40% gaat over de sporters met een letsel, niet over alle 500.", "*": "Reken 0,10 × 500 en vermenigvuldig dat met 0,40." }),
      ], "10% van 500 is 50 sporters met een letsel. 40% van 50 is 20 sporters.", { context: card, hint: "Je hebt twee vermenigvuldigingen nodig." }),
      replyRight: "Twintig mensen. Daar kan ik me iets bij voorstellen.", replyWrong: "Hoeveel mensen hadden dan eigenlijk een letsel?",
      remediation: {
        text: "Maak een tussenstap zichtbaar. Schrijf eerst op hoeveel mensen in de kleinere groep zitten. Dat aantal is de noemer voor het volgende percentage.",
        task: task("Gebruik dezelfde kaart voor een andere groep.", [
          count("been", "Hoeveel sporters hadden een letsel aan het been?", 18, "sporters", "Een heel getal, dus niet afronden.", { waarde: "Er waren 50 sporters met een letsel. Neem daar 36% van.", schaal: "36% is 0,36, niet 3,6.", "*": "Reken 0,36 × 50." }),
        ], "36% van 50 is 0,36 × 50 = 18 sporters.", { context: card }),
      },
      next: "l4",
    },
    {
      id: "l4", kind: "opdracht", buildingId: "stat", objectiveId: "l4", title: "Afgezet tegen iedereen", practiceLabel: "Aandeel van de hele groep",
      scene: "Lou kijkt nog eens naar de 40% op de kaart. \"En van alle 500 sporters samen?\"",
      task: task("Zet de 20 sporters af tegen iedereen die is gevolgd.", [
        count("deel", "Welk percentage van alle gevolgde sporters kreeg een letsel aan arm of schouder?", 4, "%", "Een heel getal, dus niet afronden.", { waarde: "Deel 20 door alle gevolgde sporters. Dat zijn er 500.", schaal: "De 40% op de kaart gaat over een kleinere groep. Deel 20 door 500 en vermenigvuldig met 100.", "*": "Reken 20 : 500 × 100." }),
      ], "20 : 500 = 0,04, dus 4%. Je krijgt hetzelfde met 0,10 × 0,40 = 0,04.", { context: card, hint: "De noemer is nu de hele gevolgde groep." }),
      replyRight: "Dat is een stuk minder dan ik dacht.", replyWrong: "Moet ik dan weer door 50 delen?",
      remediation: {
        text: "Vraag bij elk percentage: wie telt er mee in de hele groep? Hier zijn dat alle gevolgde sporters, met en zonder letsel.",
        task: task("Een verzonnen club volgt 400 turners. 40 kregen een letsel, van wie 8 aan de pols.", [
          count("pols", "Welk percentage van alle turners had een letsel aan de pols?", 2, "%", "Een heel getal, dus niet afronden.", { waarde: "Neem alle 400 turners als noemer.", schaal: "Vermenigvuldig de uitkomst van de deling met 100.", "*": "Reken 8 : 400 × 100." }),
        ], "8 : 400 = 0,02, dus 2% van alle turners."),
      },
      next: "l5",
    },
    {
      id: "l5", kind: "opdracht", buildingId: "plein", objectiveId: "l5", title: "Een regel voor de nieuwsbrief", practiceLabel: "Cijfers uitleggen",
      scene: "Lou schrijft een stukje voor de nieuwsbrief en wil de tweede kaart goed samenvatten.",
      task: task("Kies de zinnen voor de nieuwsbrief.", [
        multi("kaarten", "Kies de twee zinnen die bij de kaart passen.", { a: "In onze club krijgt dus precies 1 op de 10 leden een letsel.", b: "Van de 500 gevolgde sporters kregen er 50 een letsel.", c: "40% van de 500 sporters had een letsel aan arm of schouder.", d: "Van die 50 letsels zaten er 20 in arm of schouder." }, ["b", "d"], { a: "De kaart beschrijft een andere groep. Voor jullie club is dat geen zekere voorspelling.", c: "De 40% gaat over de letsels, niet over alle sporters." }),
      ], "Noem de groep en het aantal erbij. Dan kan niemand de percentages door elkaar halen.", { context: card, hint: "Kijk bij elke zin welke groep honderd procent is." }),
      replyRight: "Met aantallen erbij snapt iedereen het.", replyWrong: "Over welke groep gaat die zin nou?",
      remediation: {
        text: "Controleer elke zin op drie punten: klopt het aantal, staat de groep erbij en beweert de zin niet meer dan de kaart laat zien?",
        task: task("Lou schrijft een nieuwe zin over letsels aan romp of hoofd.", [
          choice("zin", "Welke zin past bij de kaart?", { a: "Van de 50 letsels zat 24% in romp of hoofd: 12 sporters.", b: "24% van alle 500 sporters had een letsel aan romp of hoofd.", c: "Wie sport, loopt 24% kans op een letsel aan romp of hoofd." }, ["a"], { b: "De 24% gaat over de letsels. Van alle sporters is het veel minder.", c: "De kaart verdeelt letsels die er al zijn. Dat is geen kans voor één persoon." }),
        ], "24% van 50 is 12 sporters, en de groep staat erbij.", { context: card }),
      },
      next: "einde",
    },
    { id: "einde", kind: "einde", buildingId: "plein", title: "Lou levert de tekst in", scene: "Lou leest de twee zinnen hardop voor, stuurt ze naar de nieuwsbrief en loopt naar de tram." },
  ],
  summary: "In deze versie leest Lou een tweede kaart, met andere aantallen en twee soorten percentages. De opdrachten gaan over andere botten, de groep achter elk percentage en een berekening in twee stappen. De cijfers zijn verzonnen voor dit voorbeeld.",
  alternative: "Je had ook eerst alle groepen met hun aantallen in een schema kunnen zetten en daarna de percentages kunnen controleren.",
};
