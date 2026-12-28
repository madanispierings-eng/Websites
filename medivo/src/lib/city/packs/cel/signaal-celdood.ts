import { preparaat, schakel, volgorde, voorspel } from "./bouw";

export const signaalVragen = [
  volgorde("gs-camp", {
    stem: "Adrenaline activeert een β-receptor, gekoppeld aan Gs. Bouw de signaalketen.",
    kaarten: [["ligand", "Adrenaline bindt aan de receptor"], ["gtp", "Het G-eiwit wisselt GDP voor GTP"], ["cyclase", "Adenylaatcyclase wordt actief"], ["camp", "De cAMP-concentratie stijgt"], ["pka", "Proteïnekinase A wordt actief"], ["doel", "Doeleiwitten worden gefosforyleerd"]],
    indringer: ["dna", "Adrenaline bindt in de kern aan DNA", "Adrenaline is wateroplosbaar en bindt aan een receptor in de celmembraan. Het gaat niet zelf naar de kern."],
    uitleg: "Gs geeft het signaal door aan adenylaatcyclase, dat cAMP maakt. cAMP activeert proteïnekinase A, dat andere eiwitten fosforyleert.",
  }),
  schakel("gs-camp", {
    stem: "In deze signaalketen via Gs ontbreekt één enzym.",
    keten: "receptor met ligand → Gs met GTP → ? → cAMP stijgt → proteïnekinase A",
    goed: "Adenylaatcyclase wordt actief", niveau: 1,
    fout: [["Fosfolipase C wordt actief", "Fosfolipase C hoort bij Gq en maakt IP₃ en DAG."], ["Fosfodiësterase wordt actief", "Fosfodiësterase breekt cAMP juist af."], ["Een receptor-tyrosinekinase wordt actief", "Dat is een ander type receptor, met eigen kinase-activiteit."]],
    uitleg: "Adenylaatcyclase zet ATP om in cAMP en is daarmee de schakel tussen Gs en proteïnekinase A.",
  }),
  voorspel("gs-camp", {
    stem: "Een cel wordt licht gestimuleerd via Gs. Je voegt een remmer toe van fosfodiësterase, het enzym dat cAMP afbreekt.",
    gevolgen: [["afbraak", "Afbraaksnelheid per molecuul cAMP", "down", "Fosfodiësterase voert de afbraak uit en is nu geremd."], ["camp", "cAMP-concentratie", "up", "De aanmaak gaat door terwijl de afbraak vertraagt."], ["pka", "Activiteit van proteïnekinase A", "up", "Meer cAMP activeert meer proteïnekinase A."]],
    uitleg: "Een boodschapperstof stijgt door meer aanmaak of door minder afbraak. Remming van fosfodiësterase versterkt het signaal via de tweede weg.",
  }),
  volgorde("gq-ip3", {
    stem: "Een hormoon activeert een receptor die gekoppeld is aan Gq. Bouw de keten tot aan klassiek proteïnekinase C.",
    kaarten: [["ligand", "Het hormoon bindt aan de receptor"], ["gq", "Gq bindt GTP"], ["plc", "Fosfolipase C splitst PIP₂"], ["ip3", "IP₃ bindt aan een kanaal in het ER"], ["ca", "Ca²⁺ stroomt uit het ER"], ["dag", "DAG blijft achter in de celmembraan"], ["pkc", "Proteïnekinase C wordt actief"]],
    verplicht: [["ligand", "gq"], ["gq", "plc"], ["plc", "ip3"], ["plc", "dag"], ["ip3", "ca"], ["ca", "pkc"], ["dag", "pkc"]], niveau: 3,
    uitleg: "De splitsing van PIP₂ geeft twee takken. IP₃ maakt Ca²⁺ vrij en DAG blijft in de membraan; klassiek proteïnekinase C heeft beide nodig.",
  }),
  voorspel("gq-ip3", {
    stem: "Een stof blokkeert de IP₃-receptor op het ER. Daarna stimuleer je de cel via Gq. Vergelijk met stimulatie zonder deze stof en kijk alleen naar het directe effect.",
    gevolgen: [["ca", "Ca²⁺-uitstroom uit het ER", "down", "IP₃ kan het kanaal niet meer openen."], ["dag", "Vorming van DAG door fosfolipase C", "same", "DAG ontstaat vóór de blokkade, bij het splitsen van PIP₂."], ["pkc", "Activiteit van klassiek proteïnekinase C", "down", "Klassiek proteïnekinase C heeft naast DAG ook Ca²⁺ nodig."]],
    niveau: 3, uitleg: "De blokkade zit alleen in de tak van IP₃. De tak van DAG loopt door, maar proteïnekinase C mist nu het Ca²⁺-signaal.",
  }),
  volgorde("rtk-ras", {
    stem: "Een groeifactor bindt aan een receptor-tyrosinekinase. Bouw de keten tot ERK.",
    kaarten: [["ligand", "Groeifactor bindt en twee receptoren vormen een paar"], ["fosfo", "De receptoren fosforyleren elkaar op tyrosine"], ["adapter", "Grb2 en SOS binden aan de receptor"], ["ras", "Ras wisselt GDP voor GTP"], ["raf", "Raf wordt actief"], ["mek", "MEK wordt actief"], ["erk", "ERK wordt actief"]],
    indringer: ["camp", "cAMP activeert proteïnekinase A", "cAMP en proteïnekinase A horen bij de route via Gs."], niveau: 3,
    uitleg: "De gefosforyleerde receptor trekt Grb2 en SOS aan. SOS activeert Ras, waarna de kinasen Raf, MEK en ERK elkaar in vaste volgorde activeren.",
  }),
  voorspel("rtk-ras", {
    stem: "Door een mutatie kan Ras GTP niet meer splitsen. Er is geen groeifactor aanwezig. Vergelijk met een normale cel zonder groeifactor.",
    gevolgen: [["ras", "Hoeveelheid Ras gebonden aan GTP", "up", "Ras zet zichzelf normaal uit door GTP te splitsen. Dat lukt hier niet."], ["erk", "Activiteit van ERK", "up", "Actief Ras blijft Raf, MEK en ERK aanzetten."], ["receptor", "Binding van groeifactor aan de receptor", "same", "Er is in beide cellen geen groeifactor, dus er bindt niets."]],
    uitleg: "Splitsing van GTP is de uitknop van Ras. Zonder uitknop loopt de groeiroute door, ook als er geen signaal van buiten is.",
  }),
  volgorde("steroidreceptor", {
    stem: "Cortisol bereikt een cel met de glucocorticoïdreceptor in het cytosol.",
    kaarten: [["membraan", "Cortisol diffundeert door de celmembraan"], ["bind", "Cortisol bindt aan de receptor in het cytosol"], ["kern", "Het complex gaat de kern in"], ["dna", "Het complex bindt aan DNA"], ["mrna", "De hoeveelheid mRNA van doelgenen verandert"], ["eiwit", "De aanmaak van bijbehorende eiwitten verandert"]],
    indringer: ["gq", "Fosfolipase C maakt IP₃", "IP₃ hoort bij een receptor in de celmembraan die aan Gq gekoppeld is."],
    uitleg: "Cortisol is vetoplosbaar en heeft geen receptor in de celmembraan nodig voor deze route. Het complex regelt genen, daarom duurt het effect uren.",
  }),
  voorspel("steroidreceptor", {
    stem: "Een cel krijgt een steroïdhormoon dat een doelgen aanzet. Tegelijk blokkeer je de transcriptie. Vergelijk met dezelfde cel zonder blokkade.",
    gevolgen: [["bind", "Binding van het hormoon aan zijn receptor", "same", "De binding gaat vooraf aan transcriptie en heeft die niet nodig."], ["mrna", "Hoeveelheid nieuw mRNA van het doelgen", "down", "mRNA ontstaat door transcriptie en die is geblokkeerd."], ["eiwit", "Aanmaak van het doeleiwit", "down", "Zonder nieuw mRNA blijft de extra eiwitaanmaak uit."]],
    uitleg: "Alles vóór de blokkade gaat door, alles erna valt weg. Het hormoon bindt dus nog wel, maar het doelgen levert niets extra op.",
  }),
  preparaat("steroidreceptor", {
    beschrijving: "Fluorescentiemicroscopie van levende cellen met een groen gemerkte receptor. Zonder hormoon ligt het groene signaal verspreid door het cytoplasma. Dertig minuten na toevoegen van een hormoon ligt het vooral in de kern. De omtrek van de cellen verandert niet.",
    kenmerk: "Het signaal verschuift van het cytoplasma naar de kern",
    andere: [["De omtrek van de cellen blijft gelijk", "De celvorm zegt niets over de plaats van de receptor."], ["De receptor is groen gemerkt", "De kleur is een hulpmiddel. De plaats van het signaal is de waarneming."]],
    vraag: "Bij welk type receptor past dit gedrag?", duiding: "Een intracellulaire receptor voor een steroïdhormoon",
    fout: [["Een receptor gekoppeld aan een G-eiwit", "Zo'n receptor zit in de celmembraan en geeft het signaal door zonder zelf naar de kern te gaan."], ["Een ligandgestuurd ionkanaal", "Een ionkanaal zit vast in een membraan en laat ionen door."]],
    uitleg: "De receptor voor glucocorticoïden wacht in het cytosol. Na binding van het hormoon gaat hij naar de kern en regelt daar genen.",
  }),
];

export const celdoodVragen = [
  volgorde("apoptose-intrinsiek", {
    stem: "Een cel met ernstige DNA-schade gaat via de mitochondriën in apoptose.",
    kaarten: [["schade", "DNA-schade activeert p53"], ["bax", "Bax en Bak maken openingen in de buitenste mitochondriale membraan"], ["cytc", "Cytochroom c komt in het cytosol"], ["apoptosoom", "Cytochroom c en Apaf-1 vormen het apoptosoom"], ["c9", "Caspase-9 wordt actief"], ["c3", "Caspase-3 wordt actief"]],
    indringer: ["fas", "FasL bindt aan de Fas-receptor", "FasL start de extrinsieke route, van buiten de cel."], niveau: 3,
    uitleg: "Cytochroom c is het alarmsignaal zodra het uit het mitochondrion lekt. Het apoptosoom activeert caspase-9 en die activeert caspase-3, die de afbraak uitvoert.",
  }),
  voorspel("apoptose-intrinsiek", {
    stem: "Een cel maakt veel extra Bcl-2, een eiwit dat Bax en Bak remt. Daarna loopt de cel DNA-schade op.",
    gevolgen: [["cytc", "Cytochroom c in het cytosol", "down", "Bcl-2 houdt de buitenste mitochondriale membraan dicht."], ["c3", "Activiteit van caspase-3", "down", "Zonder cytochroom c ontstaat geen apoptosoom en blijft caspase-3 grotendeels uit."], ["leven", "Kans dat de beschadigde cel overleeft", "up", "De route naar celdood wordt geremd, dus de cel overleeft vaker."]],
    uitleg: "Bcl-2 remt de intrinsieke route bij het mitochondrion. Cellen met veel Bcl-2 kunnen daardoor blijven leven terwijl ze beschadigd zijn.",
  }),
  volgorde("apoptose-extrinsiek", {
    stem: "Een cytotoxische T-cel zet een doelcel via Fas aan tot apoptose.",
    kaarten: [["fasl", "FasL bindt aan de Fas-receptor"], ["fadd", "FADD bindt aan de binnenkant van de receptor"], ["pro8", "Procaspase-8 verzamelt zich bij FADD"], ["c8", "Caspase-8 wordt actief"], ["c3", "Caspase-3 wordt actief"]],
    indringer: ["schade", "DNA-schade activeert p53", "DNA-schade is een startsein van binnenuit en hoort bij de intrinsieke route."],
    uitleg: "De receptor brengt via FADD meerdere moleculen procaspase-8 bij elkaar, waardoor ze elkaar activeren. Caspase-8 activeert daarna caspase-3.",
  }),
  schakel("apoptose-extrinsiek", {
    stem: "In de route die van buiten de cel begint, ontbreekt één schakel.",
    keten: "FasL bindt aan Fas → FADD bindt aan de receptor → ? → caspase-3 wordt actief",
    goed: "Caspase-8 wordt actief",
    fout: [["Caspase-9 wordt actief", "Caspase-9 wordt geactiveerd door het apoptosoom in de intrinsieke route."], ["Bcl-2 opent het mitochondrion", "Bcl-2 remt juist het openen van de buitenste mitochondriale membraan."], ["Complement maakt gaten in de celmembraan", "Complement is een ander afweermechanisme en loopt niet via FADD."]],
    uitleg: "Caspase-8 is de startcaspase van de extrinsieke route. Caspase-9 heeft die rol in de intrinsieke route.",
  }),
  voorspel("apoptose-extrinsiek", {
    stem: "Een cel mist het adaptereiwit FADD. Je voegt FasL toe. Vergelijk met een normale cel die FasL krijgt.",
    gevolgen: [["bind", "Binding van FasL aan Fas", "same", "De binding gebeurt aan de buitenkant en heeft FADD niet nodig."], ["c8", "Activatie van caspase-8", "down", "Zonder FADD komt procaspase-8 niet bij de receptor samen."], ["c3", "Activatie van caspase-3 via deze route", "down", "Caspase-8 activeert caspase-3, dus die stap valt ook weg."]],
    uitleg: "FADD is de brug tussen receptor en procaspase-8. Zonder die brug bindt het signaal nog wel, maar het komt niet verder.",
  }),
  volgorde("apoptose-vorm", {
    stem: "Een cel gaat in apoptose. Leg de veranderingen op volgorde zoals ze zich ontwikkelen.",
    kaarten: [["krimp", "De cel krimpt en laat buurcellen los"], ["condens", "Het chromatine wordt dicht en donker"], ["stuk", "De kern valt in stukken uiteen"], ["lichaam", "De cel valt uiteen in lichaampjes met een eigen membraan"], ["opname", "Fagocyten nemen de lichaampjes op"]],
    verplicht: [["krimp", "lichaam"], ["condens", "stuk"], ["stuk", "lichaam"], ["lichaam", "opname"]],
    indringer: ["lek", "De celmembraan scheurt en de inhoud lekt weg", "Een vroege scheur met lekkage past bij necrose. Bij apoptose blijft de inhoud verpakt."],
    uitleg: "De inhoud blijft steeds door membraan omgeven tot fagocyten de resten opnemen. Krimpen en verdichting van chromatine verlopen naast elkaar.",
  }),
  preparaat("apoptose-vorm", {
    beschrijving: "Lichtmicroscopie, HE-kleuring. Eén cel ligt los van haar buren en is gekrompen, met sterk roze cytoplasma. De kern is uiteengevallen in enkele donkere, gladde bolletjes. De resten zijn omgeven door membraan. In het weefsel eromheen liggen geen ontstekingscellen.",
    kenmerk: "Een gekrompen cel met donkere kernbolletjes, omgeven door membraan",
    andere: [["Het gebruik van een HE-kleuring", "HE is een standaardkleuring en zegt niets over het type celdood."], ["Het sterk roze cytoplasma", "Sterk roze cytoplasma komt ook voor bij necrose en geeft dus geen doorslag."]],
    vraag: "Welk proces past hierbij?", duiding: "Apoptose",
    fout: [["Necrose", "Bij necrose zwelt de cel, scheurt de membraan en volgt meestal ontsteking."], ["Mitose", "Bij mitose vormen chromosomen herkenbare figuren, geen losse gladde bolletjes in een gekrompen cel."], ["Hypertrofie", "Bij hypertrofie worden cellen juist groter."]],
    uitleg: "Krimpen, een kern in gladde brokjes en een dichte membraan passen bij apoptose. De inhoud lekt niet uit, dus ontsteking blijft meestal weg.",
  }),
  volgorde("necrose", {
    stem: "Een weefsel krijgt langdurig geen zuurstof. Volg een cel tot necrose.",
    kaarten: [["atp", "De hoeveelheid ATP daalt"], ["pomp", "De Na⁺/K⁺-pomp valt stil"], ["water", "Na⁺ en water stromen de cel in"], ["zwel", "De cel zwelt"], ["scheur", "De celmembraan scheurt"], ["ontsteking", "Vrijgekomen celinhoud wekt een ontsteking op"]],
    indringer: ["pakket", "De celinhoud wordt netjes verpakt in lichaampjes met membraan", "Verpakking in lichaampjes hoort bij apoptose. Bij necrose lekt de inhoud weg."],
    uitleg: "Zonder ATP valt de ionenpomp stil en volgt water het Na⁺ de cel in. Zodra de membraan scheurt, lekt de inhoud uit en reageert het weefsel met ontsteking.",
  }),
  preparaat("necrose", {
    beschrijving: "Lichtmicroscopie van een gebied zonder bloedtoevoer, HE-kleuring. Een aaneengesloten groep cellen is gezwollen. De celmembranen zijn onderbroken en celinhoud ligt tussen de cellen. De kernen zijn vaag of verdwenen. Aan de rand liggen veel neutrofielen.",
    kenmerk: "Onderbroken celmembranen met celinhoud tussen de cellen",
    andere: [["Het gebruik van een HE-kleuring", "HE is een standaardkleuring en zegt niets over het type celdood."], ["Het gebied is aaneengesloten", "Een groep aangedane cellen past hierbij, maar komt ook voor zonder celdood."]],
    vraag: "Welk proces past hierbij?", duiding: "Necrose",
    fout: [["Apoptose", "Bij apoptose krimpt een cel en blijft de membraan om de resten heen zitten."], ["Hyperplasie", "Hyperplasie is een toename van het aantal cellen, zonder verval."], ["Autofagie", "Bij autofagie breekt een cel eigen onderdelen af binnen een intacte celmembraan."]],
    uitleg: "Zwelling, kapotte membranen en ontsteking aan de rand passen bij necrose. Bij apoptose blijft de membraan dicht.",
  }),
];
