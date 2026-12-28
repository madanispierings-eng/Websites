import { preparaat, schakel, verbind, volgorde, voorspel } from "./bouw";

export const transportVragen = [
  volgorde("secretieroute", {
    stem: "Verplaats een secretie-eiwit door de cel, van aanmaak tot vrijgave.",
    kaarten: [["er", "Het eiwit wordt gemaakt aan het ruw ER en komt in het lumen"], ["blaasje", "Een transportblaasje snoert zich af van het ER"], ["golgi", "Het Golgi-apparaat bewerkt en sorteert het eiwit"], ["secretie", "Een secretieblaasje gaat naar de celmembraan"], ["vrij", "Het blaasje versmelt met de celmembraan en geeft het eiwit vrij"]],
    indringer: ["mito", "Het eiwit gaat door de binnenmembraan van een mitochondrion", "Mitochondriën liggen niet op de secretieroute."], niveau: 1,
    uitleg: "De route is ruw ER → Golgi-apparaat → secretieblaasje → buitenkant. Tussen de compartimenten reist het eiwit steeds in blaasjes.",
  }),
  voorspel("secretieroute", {
    stem: "Een stof verhindert dat blaasjes zich van het ER afsnoeren. De aanmaak van secretie-eiwit gaat voorlopig door.",
    gevolgen: [["er", "Hoeveelheid secretie-eiwit in het ER", "up", "Er komt nog eiwit bij, maar het kan niet weg."], ["golgi", "Aanvoer van nieuw eiwit naar het Golgi-apparaat", "down", "De blaasjes die het eiwit naar het Golgi-apparaat brengen, ontstaan niet meer."], ["uit", "Vrijgave van nieuw gemaakt eiwit buiten de cel", "down", "Zonder aanvoer kan nieuw eiwit de celmembraan niet bereiken."]],
    uitleg: "Voor de blokkade hoopt het eiwit zich op, erna valt de aanvoer weg. Zo kun je in elke keten zien waar hij onderbroken is.",
  }),
  preparaat("secretieroute", {
    beschrijving: "Kliercellen krijgen drie minuten radioactieve aminozuren en daarna gewone. Direct na het merken ligt de radioactiviteit bij membraanzakken met ribosomen. Na ongeveer twintig minuten ligt de meeste radioactiviteit bij een stapel gladde zakken. De celkern heeft een normale vorm.",
    stem: "Lees de beschrijving van een proef met gemerkt eiwit. Kies eerst de beslissende waarneming en voorspel daarna het volgende beeld.",
    kenmerk: "De radioactiviteit verschuift van zakken met ribosomen naar gladde zakken",
    andere: [["De celkern heeft een normale vorm", "De kernvorm zegt niets over de weg van het gemerkte eiwit."], ["De aminozuren zijn radioactief", "Dat is de meetmethode; het gaat om de plaats van het signaal in de tijd."]],
    vraag: "Waar verwacht je het grootste deel van het signaal daarna?", duiding: "In blaasjes bij de celmembraan en vervolgens buiten de cel",
    fout: [["In de matrix van mitochondriën", "Eiwitten die via het Golgi-apparaat lopen, gaan niet naar de mitochondriën."], ["In de celkern", "Kerneiwitten worden in het cytosol gemaakt en komen niet door het Golgi-apparaat."], ["Weer verspreid over losse ribosomen", "Het eiwit is al af en keert niet terug naar ribosomen."]],
    niveau: 3, uitleg: "Het signaal volgt één groep eiwitten in de tijd: ruw ER, Golgi-apparaat, secretieblaasjes en tot slot de buitenkant van de cel.",
  }),
  volgorde("endocytose", {
    stem: "Een cel neemt LDL op via de LDL-receptor.",
    kaarten: [["bind", "LDL bindt aan de receptor op de celmembraan"], ["put", "Receptoren verzamelen zich in een putje met clathrine"], ["afsnoer", "Het putje snoert zich af tot een blaasje"], ["endosoom", "In het zure endosoom laat LDL de receptor los"], ["terug", "De receptor keert terug naar de celmembraan"], ["lyso", "LDL gaat naar het lysosoom en wordt afgebroken"]],
    verplicht: [["bind", "afsnoer"], ["put", "afsnoer"], ["afsnoer", "endosoom"], ["endosoom", "terug"], ["endosoom", "lyso"]], niveau: 3,
    uitleg: "LDL-receptoren kunnen zich ook zonder LDL al in putjes verzamelen, dus die volgorde ligt niet vast. In het zure endosoom splitst de route: de receptor gaat terug voor hergebruik en LDL gaat naar het lysosoom.",
  }),
  preparaat("endocytose", {
    beschrijving: "Elektronenmicroscopie van de rand van een cel. De celmembraan heeft een kleine instulping van ongeveer 100 nm. Aan de cytoplasmakant van die instulping ligt een donkere, stekelige mantel. In de instulping liggen enkele kleine bolletjes. Verderop is de membraan glad.",
    kenmerk: "Een donkere, stekelige mantel aan de cytoplasmakant van de instulping",
    andere: [["Een gladde membraan verderop", "Gladde membraan komt overal voor en zegt niets over de instulping."], ["De plaats aan de rand van de cel", "Aan de celrand gebeuren veel processen, ook exocytose."]],
    vraag: "Welk proces is hier begonnen?", duiding: "Receptorgemedieerde endocytose",
    fout: [["Exocytose van een secretieblaasje", "Bij exocytose versmelt een blaasje van binnenuit. Een clathrinemantel hoort bij afsnoering naar binnen."], ["Fagocytose van een bacterie", "Fagocytose werkt met grote uitstulpingen om een deeltje van meestal meer dan 500 nm."], ["Diffusie door een ionkanaal", "Diffusie door een kanaal geeft geen instulping van de membraan."]],
    uitleg: "De donkere mantel bestaat uit clathrine. Clathrine helpt de membraan met gebonden receptoren naar binnen te buigen.",
  }),
  volgorde("exocytose", {
    stem: "Een zenuwuiteinde geeft neurotransmitter vrij. De blaasjes zijn al gevuld.",
    kaarten: [["vervoer", "Een blaasje wordt langs het celskelet vervoerd"], ["dok", "Het blaasje legt aan bij de celmembraan"], ["calcium", "Ca²⁺ stroomt de cel in"], ["fusie", "Blaasje en celmembraan versmelten"], ["vrij", "Neurotransmitter komt buiten de cel"]],
    verplicht: [["vervoer", "dok"], ["dok", "fusie"], ["calcium", "fusie"], ["fusie", "vrij"]],
    indringer: ["clathrine", "Clathrine trekt het blaasje van buiten naar binnen", "Clathrine hoort bij endocytose, dus bij transport de cel in."],
    uitleg: "Aanleggen en het binnenstromen van Ca²⁺ zijn allebei nodig voordat de membranen versmelten. Welke van de twee eerst komt, ligt in dit schema niet vast.",
  }),
  schakel("exocytose", {
    stem: "Bij gereguleerde secretie wachten gevulde blaasjes tot er een signaal komt.",
    keten: "blaasje ligt klaar aan de celmembraan → ? → membranen versmelten → inhoud komt vrij",
    goed: "De Ca²⁺-concentratie in het cytosol stijgt",
    fout: [["Het Golgi-apparaat vormt een nieuw blaasje", "Het blaasje ligt al klaar, dus deze stap is al voorbij."], ["Clathrine omhult het blaasje", "Clathrine helpt bij het vormen van blaasjes, niet bij het versmelten met de celmembraan."], ["De signaalsequentie wordt afgesplitst", "Dat gebeurt al in het ER, tijdens de aanmaak van het eiwit."]],
    uitleg: "De stijging van Ca²⁺ is het startsein. Ca²⁺ bindt een sensoreiwit, waarna SNARE-eiwitten de membranen laten versmelten.",
  }),
  volgorde("kernimport", {
    stem: "Een transcriptiefactor met een kernlokalisatiesignaal wordt in het cytosol gemaakt en gaat naar de kern.",
    kaarten: [["importine", "Importine herkent het kernlokalisatiesignaal"], ["porie", "Het complex gaat door een kernporie"], ["ran", "Ran-GTP bindt aan importine"], ["los", "De transcriptiefactor komt vrij in de kern"]],
    indringer: ["er", "Het eiwit wordt in het ER-lumen geschoven", "Kerneiwitten worden in het cytosol gemaakt en komen niet in het ER-lumen."], niveau: 3,
    uitleg: "Importine brengt het eiwit door de porie. In de kern is veel Ran-GTP; dat bindt importine, waardoor de lading loslaat.",
  }),
  voorspel("kernimport", {
    stem: "Door een mutatie verliest één transcriptiefactor zijn kernlokalisatiesignaal. Het eiwit is te groot om vanzelf door een kernporie te gaan.",
    gevolgen: [["cytosol", "Hoeveelheid van dit eiwit in het cytosol", "up", "Importine herkent het eiwit niet meer, dus het blijft achter in het cytosol."], ["kern", "Hoeveelheid van dit eiwit in de kern", "down", "Zonder signaal komt het eiwit niet door de kernporie."], ["ander", "Import van andere eiwitten met een intact signaal", "same", "Importine en de poriën werken nog; alleen dit ene eiwit mist zijn signaal."]],
    uitleg: "Het kernlokalisatiesignaal is een adreslabel op het eiwit zelf. Een fout in dat label treft alleen dat eiwit.",
  }),
];

export const cyclusVragen = [
  volgorde("cyclusfasen", {
    stem: "Een cel is net ontstaan uit een deling en gaat zelf opnieuw delen.",
    kaarten: [["g1", "De cel groeit; elk chromosoom heeft één chromatide"], ["s", "Het DNA wordt verdubbeld"], ["g2", "De cel controleert het verdubbelde DNA en bereidt de deling voor"], ["m", "De zusterchromatiden worden verdeeld over twee kernen"]],
    indringer: ["g0", "De cel verlaat de cyclus en deelt niet meer", "Dit is G0. Deze cel blijft in de cyclus en gaat opnieuw delen."], niveau: 1,
    uitleg: "De vaste volgorde is G1, S, G2 en M. Verdubbelen moet klaar zijn voordat de cel verdeelt, anders krijgen de dochtercellen niet allebei al het DNA.",
  }),
  verbind("cyclusfasen", {
    stem: "Verbind elke gebeurtenis met de fase van de celcyclus.",
    prompt: "Trek vanaf elke gebeurtenis één lijn. Eén fase blijft over.",
    links: [["scheiding", "Zusterchromatiden gaan uit elkaar"], ["controle", "Controle van het volledig verdubbelde DNA"], ["synthese", "Aanmaak van een tweede kopie van het DNA"]],
    rechts: [["g1", "G1"], ["s", "S"], ["g2", "G2"], ["m", "M"]],
    paren: [["scheiding", "m"], ["controle", "g2"], ["synthese", "s"]],
    fout: "De S staat voor synthese van DNA. Bepaal van daaruit wat ervoor en wat erna komt.",
    uitleg: "In S verdubbelt het DNA, in G2 controleert de cel het resultaat en in M gaan de chromatiden uit elkaar. G1 ligt vóór de verdubbeling.",
  }),
  volgorde("mitosefasen", {
    stem: "Leg de gebeurtenissen van de mitose op volgorde.",
    kaarten: [["condens", "Chromosomen worden kort en dik, de kernmembraan is nog heel"], ["draden", "De kernmembraan valt uiteen en spoeldraden hechten aan kinetochoren"], ["rij", "Alle chromosomen liggen op één lijn in het midden"], ["uiteen", "Zusterchromatiden bewegen naar tegenovergestelde polen"], ["kernen", "Rond beide groepen chromosomen ontstaat een nieuwe kernmembraan"]],
    uitleg: "Dit zijn profase, prometafase, metafase, anafase en telofase. Spoeldraden kunnen de kinetochoren pas bereiken als de kernmembraan uiteen is gevallen.",
  }),
  schakel("mitosefasen", {
    stem: "In dit overzicht van de mitose ontbreekt één beeld.",
    keten: "spoeldraden hechten aan de kinetochoren → ? → zusterchromatiden bewegen naar de polen → twee nieuwe kernmembranen",
    goed: "Alle chromosomen liggen op één lijn in het midden", niveau: 1,
    fout: [["Het DNA verdubbelt", "Het DNA is al verdubbeld in de S-fase, vóór de mitose."], ["De chromosomen ontrollen zich", "Ontrollen gebeurt in de telofase, na het uiteengaan."], ["Homologe chromosomen vormen paren", "Paarvorming hoort bij de profase van meiose I."]],
    uitleg: "Dit is de metafase. Pas als elk chromosoom aan beide polen vastzit en in het midden ligt, gaan de zusterchromatiden uit elkaar.",
  }),
  preparaat("mitosefasen", {
    beschrijving: "Lichtmicroscopie van een delende cel. Er is geen kernmembraan zichtbaar. Twee even grote groepen chromosomen liggen op enige afstand van elkaar. De armen van de chromosomen wijzen naar het midden van de cel, de centromeren naar de polen. De cel is iets langer dan de cellen ernaast.",
    kenmerk: "Twee groepen chromosomen met de centromeren naar de polen gericht",
    andere: [["Er is geen kernmembraan zichtbaar", "Dat geldt ook voor de prometafase en de metafase."], ["De cel is iets langer dan de cellen ernaast", "De celvorm varieert en is minder betrouwbaar dan de stand van de chromosomen."]],
    vraag: "In welke fase is de cel?", duiding: "Anafase", proeve: false,
    fout: [["Metafase", "In de metafase liggen alle chromosomen nog samen op één lijn."], ["Profase", "In de profase zijn de chromosomen nog niet verdeeld over twee groepen."], ["Telofase", "In de telofase liggen de groepen bij de polen en vormt zich een nieuwe kernmembraan."]],
    uitleg: "De centromeren worden naar de polen getrokken en de armen slepen erachteraan. Dat patroon hoort bij de anafase.",
  }),
  volgorde("g1-controle", {
    stem: "Een groeifactor laat een rustende cel aan de S-fase beginnen.",
    kaarten: [["groei", "Een groeifactor activeert de cel"], ["cycline", "De cel maakt cycline D"], ["cdk", "Cycline D activeert CDK4 en CDK6"], ["rb", "Rb raakt gefosforyleerd"], ["e2f", "E2F komt vrij"], ["genen", "Genen voor de S-fase worden overgeschreven"]],
    indringer: ["cohesine", "Separase knipt cohesine door", "Dit hoort bij het begin van de anafase, niet bij de overgang van G1 naar S."], niveau: 3,
    uitleg: "Rb houdt E2F vast en werkt zo als rem. CDK4 en CDK6 fosforyleren Rb, waardoor E2F vrijkomt en de genen voor de S-fase aanzet.",
  }),
  voorspel("g1-controle", {
    stem: "Delende cellen met een werkend Rb-eiwit krijgen een remmer van CDK4 en CDK6.",
    gevolgen: [["rb", "Fosforylering van Rb", "down", "CDK4 en CDK6 fosforyleren Rb. Remming verlaagt dat dus."], ["e2f", "Hoeveelheid vrij E2F", "down", "Rb zonder fosfaat houdt E2F vast."], ["g1", "Aandeel cellen in G1", "up", "De cellen komen de overgang naar S niet door en blijven in G1 staan."]],
    niveau: 3, uitleg: "Met minder CDK-activiteit blijft Rb op de rem staan. E2F blijft gebonden en de cellen hopen zich op in G1.",
  }),
  volgorde("spoelcontrole", {
    stem: "Het laatste chromosoom hecht zich aan de spoeldraden. Volg de keten tot de zusterchromatiden loslaten.",
    kaarten: [["vast", "Alle kinetochoren zitten vast aan spoeldraden"], ["apc", "APC/C wordt actief"], ["securine", "Securine wordt afgebroken"], ["separase", "Separase wordt actief"], ["cohesine", "Cohesine wordt doorgeknipt"], ["los", "Zusterchromatiden laten elkaar los"]],
    niveau: 3, hint: "Securine is een remmer van separase.",
    uitleg: "APC/C ruimt securine op, waardoor separase vrijkomt. Separase knipt cohesine door, het eiwit dat de zusterchromatiden bij elkaar houdt.",
  }),
  voorspel("spoelcontrole", {
    stem: "In een cel in metafase zit één kinetochoor niet vast aan een spoeldraad. Vergelijk met een cel waarin alle kinetochoren vastzitten.",
    gevolgen: [["apc", "Activiteit van APC/C-Cdc20", "down", "Een los kinetochoor geeft een stopsignaal dat APC/C-Cdc20 remt."], ["securine", "Hoeveelheid securine", "up", "Zonder actief APC/C wordt securine niet afgebroken."], ["cohesine", "Doorknippen van cohesine", "down", "Securine houdt separase geremd, dus cohesine blijft heel."]],
    niveau: 3, uitleg: "Eén los kinetochoor is genoeg om te wachten. Zo voorkomt de cel dat een dochtercel een chromosoom te veel of te weinig krijgt.",
  }),
  preparaat("spoelcontrole", {
    beschrijving: "Fluorescentiemicroscopie van een delende cel. De chromosomen zijn blauw en de spoeldraden groen. Bijna alle chromosomen liggen op één lijn in het midden. Eén chromosoom ligt nog dicht bij een pool en heeft geen contact met spoeldraden van de andere pool. Nergens zijn zusterchromatiden van elkaar los.",
    kenmerk: "Eén chromosoom heeft geen contact met spoeldraden van de andere pool",
    andere: [["De spoeldraden zijn groen", "De kleur komt van de gebruikte markering en heeft geen biologische betekenis."], ["De meeste chromosomen liggen in het midden", "Dat past bij de metafase, maar verklaart niet waarom de cel nog wacht."]],
    vraag: "Wat verwacht je dat de cel doet?", duiding: "Wachten met de anafase tot ook dit chromosoom goed vastzit",
    fout: [["Meteen alle zusterchromatiden scheiden", "Het spoelcontrolepunt remt APC/C zolang er een kinetochoor los is."], ["Het DNA van dit chromosoom opnieuw verdubbelen", "DNA verdubbelt in de S-fase, niet tijdens de mitose."], ["Teruggaan naar G1 zonder te delen", "Het controlepunt vertraagt de deling; het stuurt de cel niet standaard terug naar G1."]],
    uitleg: "Het spoelcontrolepunt kijkt of elk kinetochoor goed vastzit. Eén slecht gehecht chromosoom stelt de anafase uit.",
  }),
];
