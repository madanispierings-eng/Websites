import { Rng, mix } from "./rng";
import { alsoFits, analogyGroups, pairLines, themeClash } from "./lexicon";
import type { Level, SelQuestion, Tier } from "./types";

/** Own word lists. Per line: the pair (= same meaning, x opposite) and two words that match nothing. */
const relationLines: Record<Level, string> = {
  1: `
begin x einde | tafel, zacht
snel = vlug | rond, duur
boos = kwaad | klein, nat
dapper x laf | lang, rijp
stil x luid | breed, zuur
ziek x gezond | lui, blauw
moe = vermoeid | trots, scheef
arm x rijk | glad, koud
netjes = ordelijk | bitter, vroeg
winnen x verliezen | slapen, schrijven
kopen x verkopen | tekenen, zingen
starten = beginnen | drinken, bouwen
antwoord x vraag | brug, wolk
mooi = fraai | diep, jong
droevig = verdrietig | scherp, dik
vriend x vijand | dokter, koning
helder x troebel | hongerig, smal
slim = intelligent | zwaar, oud
openen x sluiten | rennen, koken
leeg x vol | grijs, eerlijk
geluk x pech | regen, muur
hulp = steun | kleur, reis
bang = angstig | plat, zoet
haat x liefde | plicht, waarheid
toestaan x verbieden | wandelen, lachen
fout = vergissing | gewoonte, belofte
sterk x zwak | blij, stoffig
bijna = haast | vaak, buiten
kiezen = selecteren | groeien, wachten
geven x nemen | dromen, zwemmen
zeldzaam x algemeen | vochtig, koppig
beroemd = bekend | donker, los
nuttig x nutteloos | verlegen, warm
plotseling = opeens | langzaam, beleefd
groeien x krimpen | luisteren, betalen
eenvoudig = simpel | vrolijk, heet
aankomst x vertrek | oorlog, geluid
ruzie = onenigheid | snelheid, honger
veilig x gevaarlijk | dorstig, hoekig
altijd x nooit | hier, samen`,
  2: `
gierig x gul | nuchter, stijf
koppig = eigenwijs | tevreden, doorzichtig
tijdelijk x blijvend | zichtbaar, gelovig
nauwkeurig = precies | zuinig, dromerig
verklaren = toelichten | verbergen, vervoeren
toename x afname | uitspraak, voorraad
oprecht x huichelachtig | vermoeiend, vruchtbaar
aarzelen = twijfelen | beloven, verdelen
gevolg x oorzaak | gewicht, traditie
schaars x overvloedig | plechtig, jaloers
bedroefd x opgewekt | ongeduldig, nieuwsgierig
nederlaag x overwinning | verdrag, grens
voorzichtig = behoedzaam | gastvrij, brutaal
onderscheid = verschil | invloed, bezit
vijandig x vriendelijk | verouderd, lawaaierig
toestemming = goedkeuring | vertraging, afkomst
goedkeuren x afkeuren | vervangen, uitstellen
soepel x star | grondig, dankbaar
geheim x openbaar | plaatselijk, breekbaar
vermoeden = veronderstellen | bereiken, verwijderen
verslechtering x verbetering | ontmoeting, voorwaarde
trots x beschaamd | slordig, lenig
ruilen = wisselen | besparen, ontsnappen
moed = lef | geduld, ijver
afwijzen x aanvaarden | verzamelen, oversteken
vlijtig = ijverig | sluw, bleek
oppervlakkig x diepgaand | eetbaar, eenzaam
duidelijk x vaag | trouw, vlak
beperken x uitbreiden | herinneren, bezoeken
strijd = gevecht | wedloop, beloning
zuiver = rein | trillend, hol
onmisbaar x overbodig | schuldig, wazig
verplicht x vrijwillig | tijdig, verwant
bezorgd = ongerust | geleerd, handig
winst x verlies | ruimte, taal
zwijgen x spreken | knielen, wegen
hinderen = belemmeren | ontdekken, vertalen
inzicht = begrip | vermaak, afstand
gelijktijdig = simultaan | uitgestrekt, erfelijk
kwetsbaar x weerbaar | onleesbaar, tijdig`,
  3: `
abstract x concreet | gastvrij, urgent
ambigu = dubbelzinnig | vruchteloos, statig
acuut x chronisch | steriel, lateraal
consensus = overeenstemming | relevantie, impuls
expliciet x impliciet | empirisch, broos
heterogeen x homogeen | rudimentair, plausibel
marginaal = onbeduidend | samenhangend, onverstoorbaar
pragmatisch = praktisch | melancholisch, anoniem
autonoom x afhankelijk | feestelijk, tastbaar
stagnatie x vooruitgang | getuigenis, nuance
temperen x aanwakkeren | veinzen, raadplegen
legitiem = rechtmatig | broos, monotoon
adequaat = passend | arrogant, lineair
frugaal x spilziek | dociel, latent
reduceren = verminderen | valideren, anticiperen
objectief x subjectief | collectief, robuust
synthese x analyse | diagnose, prognose
integer x corrupt | flegmatiek, diffuus
evident = overduidelijk | vergankelijk, eufoor
incidenteel x structureel | therapeutisch, mondeling
bagatelliseren x overdrijven | improviseren, delegeren
animositeit = vijandigheid | nostalgie, discretie
inspecteren = onderzoeken | verloochenen, afdwalen
volatiel = veranderlijk | spraakzaam, tactvol
sceptisch x goedgelovig | sereen, summier
beknopt x uitvoerig | gewiekst, prikkelbaar
consolideren = bestendigen | parafraseren, verhuizen
deficiënt = tekortschietend | uitbundig, neutraal
eensgezind x verdeeld | plaatsvervangend, bedaagd
causaal = oorzakelijk | jaarlijks, schriftelijk
progressief x behoudend | aards, onpeilbaar
ontkrachten x bevestigen | vermengen, bezinken
altruïstisch x zelfzuchtig | bijziend, plechtstatig
dilemma = tweestrijd | mandaat, privilege
sporadisch x veelvuldig | onomkeerbaar, onpartijdig
validiteit = geldigheid | intensiteit, solidariteit
extern x intern | verbaal, primitief
devies = motto | decreet, attribuut
hypothetisch = verondersteld | hartstochtelijk, onverwoestbaar
veelal x zelden | elders, vergeefs`,
};

/** Own list: a : b = c : right | four wrong options. */
const analogyLines: Record<Level, string> = {
  1: `
vogel : vliegen = vis : zwemmen | water, vin, zee, duiken
handschoen : hand = sok : voet | schoen, teen, been, wol
dag : week = maand : jaar | uur, seizoen, datum, eeuw
schrijver : boek = schilder : schilderij | kwast, verf, museum, muur
honger : eten = dorst : drinken | water, droog, glas, keel
hond : puppy = kat : kitten | poes, kater, muis, vacht
oog : zien = oor : horen | geluid, hoofd, luid, muziek
warm : heet = koel : koud | lauw, ijs, winter, zacht
bakker : brood = slager : vlees | winkel, mes, koe, slacht
auto : garage = vliegtuig : hangar | piloot, lucht, vleugel, landing
appel : fruit = wortel : groente | oranje, aarde, konijn, blad
kapitein : schip = piloot : vliegtuig | luchthaven, lucht, uniform, reis
boom : bos = soldaat : leger | oorlog, wapen, uniform, generaal
begin : einde = geboorte : dood | leven, baby, ziekte, leeftijd
koning : koningin = haan : kip | ei, kuiken, hok, veer
lepel : soep = mes : vlees | vork, scherp, bord, keuken
boot : water = trein : rails | station, reis, wagon, conducteur
leraar : school = arts : ziekenhuis | patiënt, medicijn, verpleger, jas
schaap : wol = koe : melk | wei, boer, kalf, gras
zaag : zagen = hamer : slaan | spijker, hout, steel, timmerman
rood : kleur = drie : getal | vier, tellen, vijf, som
mond : praten = neus : ruiken | gezicht, geur, bloem, adem
bij : honing = kip : ei | haan, veer, nest, hok
vloer : beneden = plafond : boven | kamer, lamp, muur, wit
pen : schrijven = schaar : knippen | papier, scherp, kapper, plakken
fiets : wielen = tafel : poten | stoel, hout, eten, blad
eten : bord = drinken : glas | dorst, water, fles, keel
bloem : tuin = boek : bibliotheek | lezen, schrijver, papier, verhaal
januari : maand = herfst : seizoen | oktober, wind, blad, weer
sleutel : slot = schroevendraaier : schroef | hamer, gereedschap, moer, hout`,
  2: `
druppel : regen = vlok : sneeuw | winter, ijs, wit, smelten
dirigent : orkest = trainer : elftal | bal, stadion, wedstrijd, fluit
hoofdstuk : boek = bedrijf : toneelstuk | acteur, theater, applaus, regisseur
thermometer : temperatuur = barometer : luchtdruk | weer, wind, kwik, hoogte
blij : euforisch = boos : woedend | verdrietig, kalm, ruzie, nors
zaad : plant = ei : vogel | nest, schaal, dooier, broeden
advocaat : cliënt = arts : patiënt | recept, ziekte, praktijk, verpleger
hectare : oppervlakte = liter : inhoud | water, fles, gewicht, meter
woord : zin = noot : melodie | piano, zanger, toon, balk
gierig : geld = gulzig : eten | honger, dik, keuken, dorst
architect : ontwerp = componist : muziekstuk | orkest, concert, dirigent, piano
hart : pompen = long : ademen | borst, lucht, zuurstof, rib
vraag : antwoord = probleem : oplossing | moeilijkheid, vraagstuk, oorzaak, denken
rijp : vrucht = volwassen : mens | oud, kind, leeftijd, wijs
eiland : zee = oase : woestijn | palm, water, zand, kameel
fluisteren : schreeuwen = sluipen : stampen | kruipen, kat, rennen, stil
klok : tijd = weegschaal : gewicht | kilo, keuken, balans, zwaar
brandweer : brand = politie : misdaad | agent, uniform, sirene, gevangenis
vingerafdruk : dader = handtekening : ondertekenaar | contract, naam, pen, papier
zuinig : gierig = dapper : roekeloos | laf, held, voorzichtig, trots
fundament : gebouw = wortel : boom | tak, blad, grond, water
regisseur : film = redacteur : krant | lezer, nieuws, papier, bioscoop
medicijn : genezen = voedsel : voeden | koken, honger, eetlust, gezond
trap : verdiepingen = brug : oevers | rivier, water, boten, pijlers
rups : vlinder = kikkervisje : kikker | vijver, pad, staart, vis
vergeten : herinneren = verliezen : vinden | zoeken, kwijt, winnen, missen
batterij : zaklamp = benzine : auto | tank, garage, weg, olie
kudde : schapen = zwerm : bijen | honing, korf, imker, koningin
jury : beoordelen = getuige : verklaren | rechter, zien, rechtbank, liegen
lawaai : oren = stank : neus | geur, afval, parfum, mond
examen : slagen = wedstrijd : winnen | meedoen, sport, trainen, prijs
landkaart : gebied = plattegrond : gebouw | architect, papier, etage, schaal
eb : vloed = daling : stijging | zee, helling, maan, val
kompas : richting = snelheidsmeter : snelheid | auto, weg, kilometer, bekeuring
gebed : kerk = college : universiteit | student, hoogleraar, tentamen, studie`,
  3: `
hypothese : toetsen = verdachte : verhoren | rechter, misdaad, politie, ontsnappen
antoniem : tegengesteld = synoniem : gelijk | woord, betekenis, taal, vergelijkbaarheid
bacterie : antibioticum = schimmel : antimycoticum | vaccin, infectie, champignon, vocht
euforie : vreugde = paniek : angst | gevaar, rust, vlucht, menigte
katalysator : versnellen = remstof : vertragen | stoppen, reactie, enzym, verhogen
autocraat : alleenheerschappij = democraat : volksheerschappij | president, verkiezing, partij, grondwet
prognose : toekomst = anamnese : verleden | ziekte, arts, heden, geheugen
filantroop : vrijgevig = lafaard : bang | dapper, zwak, vlucht, held
steekproef : populatie = proefje : gerecht | kok, smaak, honger, recept
nier : filteren = maag : verteren | slikken, zuur, voedsel, darm
summier : uitvoerig = schraal : overvloedig | arm, droog, dun, karig
nomade : zwerven = kluizenaar : afzonderen | bidden, wandelen, wonen, zwijgen
alibi : onschuld = diploma : bekwaamheid | school, examen, werkgever, papier
embryo : foetus = zuigeling : peuter | moeder, geboorte, kleuter, wieg
plagiaat : tekst = vervalsing : schilderij | dief, museum, lijst, kopie
fossiel : paleontoloog = gesteente : geoloog | berg, archeoloog, mineraal, hamer
consensus : onenigheid = harmonie : dissonantie | muziek, akkoord, rust, melodie
grammatica : taal = spelregels : sport | scheidsrechter, winnaar, wedstrijdbal, training
impliciet : expliciet = verborgen : zichtbaar | geheim, bedekt, diep, donker
insuline : hormoon = pepsine : enzym | maag, eiwit, suiker, vitamine
epiloog : roman = nagerecht : maaltijd | ijs, voorgerecht, restaurant, zoet
corrigeren : fout = genezen : ziekte | arts, gezondheid, herstel, medicijn
seismograaf : aardbeving = hartfilmpje : hartritme | arts, bloeddruk, elektrode, ziekenhuis
altruïsme : egoïsme = bescheidenheid : hoogmoed | verlegenheid, eenvoud, deugd, trouw
osmose : water = diffusie : deeltjes | membraan, energie, cel, warmte
oncoloog : kanker = cardioloog : hartziekten | bloeddruk, hartfilmpje, ziekenhuis, operatie
wet : parlement = vonnis : rechter | misdaad, gevangenis, advocaat, straf
chirurg : opereren = psycholoog : behandelen | denken, gedrag, praktijk, cliënt
ambigu : eenduidig = grillig : voorspelbaar | wisselend, vreemd, weerbarstig, onverwacht
archipel : eilanden = sterrenbeeld : sterren | hemel, planeten, nacht, telescoop
recidive : terugkeer = remissie : afname | genezing, ziekte, toename, behandeling
censuur : publicatie = embargo : handel | oorlog, land, prijs, goederen
netvlies : licht = trommelvlies : geluid | oor, gehoor, muziek, stilte
tolerantie : verdragen = empathie : meevoelen | verdriet, helpen, luisteren, vriendschap
monoloog : één = dialoog : twee | gesprek, toneel, spreken, veel`,
};

type Relation = { pair: [string, string]; same: boolean; rest: string[]; level: Level };
type Analogy = { a: string; b: string; c: string; right: string; wrong: string[]; level: Level };
const levels: Level[] = [1, 2, 3];
const lines = (s: string) => s.trim().split("\n");

export const relationBank: Relation[] = levels.flatMap((level) => lines(relationLines[level]).map((l) => {
  const [pair, rest] = l.split(" | ");
  const same = pair.includes(" = ");
  return { pair: pair.split(same ? " = " : " x ") as [string, string], same, rest: rest.split(", "), level };
}));

export const analogyBank: Analogy[] = levels.flatMap((level) => lines(analogyLines[level]).map((l) => {
  const [head, wrong] = l.split(" | ");
  const [left, right] = head.split(" = ");
  const [a, b] = left.split(" : "), [c, d] = right.split(" : ");
  return { a, b, c, right: d, wrong: wrong.split(", "), level };
}));

/* ---------- The large lists, for the ten steps ---------- */

type Pair = { cls: string; theme: string; pair: [string, string]; same: boolean };
const tiers: Tier[] = [1, 2, 3, 4, 5];
const once = <T>(make: () => T) => { let v: T | undefined; return () => (v ??= make()); };

const lexicon = once(() => {
  const old = new Set(relationBank.map((r) => [...r.pair].sort().join()));
  const partners = new Map<string, Set<string>>();
  const link = (a: string, b: string) => { for (const [x, y] of [[a, b], [b, a]]) partners.set(x, (partners.get(x) ?? new Set()).add(y)); };
  relationBank.forEach((r) => link(...r.pair));
  const all = tiers.map((t) => lines(pairLines[t]).flatMap((l): Pair[] => {
    const [head, body] = l.split(": ");
    const [cls, theme] = head.split(" ");
    return body.split(", ").map((x) => { const same = x.includes("="); return { cls, theme, same, pair: x.split(same ? "=" : " x ") as [string, string] }; });
  }));
  all.flat().forEach((p) => link(...p.pair));
  return { tiers: all.map((ps) => ps.filter((p) => !old.has([...p.pair].sort().join()))), partners };
});

const clash = (a: string, b: string) => a === b || themeClash.some((g) => g.includes(a) && g.includes(b));

function fromPair(rng: Rng, p: Pair, tier: Tier): Relation {
  const { tiers: all, partners } = lexicon();
  const pool = all[tier - 1].filter((x) => x.cls === p.cls && !clash(x.theme, p.theme));
  const near = (a: string, b: string) => a === b || partners.get(a)?.has(b) || [...(partners.get(a) ?? [])].some((m) => partners.get(m)?.has(b));
  const rest: string[] = [], themes: string[] = [];
  for (const x of rng.shuffle(pool)) {
    const w = rng.pick(x.pair);
    if (themes.some((t) => clash(t, x.theme)) || [...p.pair, ...rest].some((y) => near(w, y))) continue;
    rest.push(w); themes.push(x.theme);
    if (rest.length === 2) break;
  }
  return { pair: p.pair, same: p.same, rest, level: tier < 3 ? 1 : tier < 5 ? 2 : 3 };
}

/** The older hand-picked items, spread over the five tiers. */
const share = <T extends { level: Level }>(bank: T[], tier: Tier) => {
  const of = (l: Level) => bank.filter((x) => x.level === l);
  return tier === 3 ? of(2) : of(tier < 3 ? 1 : 3).filter((_, i) => i % 2 === (tier === 1 || tier === 4 ? 0 : 1));
};

/** `n` questions for one tier; a word pair returns only after all others have had a turn, with other company. */
export function relationSet(rng: Rng, tier: Tier, n: number): SelQuestion[] {
  const own = lexicon().tiers[tier - 1];
  // The hand-picked items have fixed company, so they take part once.
  const items = [...rng.shuffle([...share(relationBank, tier), ...own]), ...rng.shuffle(own)];
  return Array.from({ length: n }, (_, i) => {
    const x = items[i % items.length];
    return relation(rng, "theme" in x ? fromPair(rng, x, tier) : x);
  });
}

type Link = { say: string; c: string; d: string; own: string[] };
const links = once(() => tiers.map((t) => lines(analogyGroups[t]).map((l): Link[] => {
  const [head, body] = l.split(" | ");
  return body.split("; ").map((x) => { const [cd, own] = x.split(":"); const [c, d] = cd.split(">"); return { say: head, c, d, own: own.split(",") }; });
})));

const up = (s: string) => s[0].toUpperCase() + s.slice(1);
const fill = (say: string, a: string, b: string) => up(say.replace(/\b[AB]\b/g, (m) => (m === "A" ? a : b)));

export function analogySet(rng: Rng, tier: Tier, n: number): SelQuestion[] {
  const groups = links()[tier - 1];
  const own = groups.flatMap((g) => g.map((x) => ({ g, x })));
  const items = [...rng.shuffle([...share(analogyBank, tier), ...own]), ...rng.shuffle(own)];
  return Array.from({ length: n }, (_, i) => {
    const it = items[i % items.length];
    if (!("g" in it)) return analogy(rng, it);
    const { g, x } = it;
    const from = rng.pick(g.filter((y) => y.c !== x.c && y.d !== x.d && y.c !== x.d && y.d !== x.c));
    const used = new Set([x.c, x.d, from.c, from.d, ...x.own, ...(alsoFits[x.c] ?? [])]);
    const others = rng.shuffle([...new Set(g.map((y) => y.d))]).filter((w) => !used.has(w));
    const { options, answer } = mix(rng, [x.d], [...x.own, ...others.slice(0, 2)]);
    return {
      part: "woordanalogieen", level: tier < 3 ? 1 : tier < 5 ? 2 : 3, prompt: `${from.c} - ${from.d} = ${x.c} - ?`,
      options: options.map((text) => ({ text })), answer,
      explain: `${fill(x.say, from.c, from.d)} ${fill(x.say, x.c, x.d)}`,
    };
  });
}

export function relation(rng: Rng, item: Relation): SelQuestion {
  const { options, answer } = mix(rng, [...item.pair], item.rest);
  return {
    part: "woordrelaties", level: item.level, options: options.map((text) => ({ text })), answer,
    explain: `${item.pair[0]} en ${item.pair[1]} betekenen ${item.same ? "ongeveer hetzelfde" : "het tegenovergestelde"}.`,
  };
}

export function analogy(rng: Rng, item: Analogy): SelQuestion {
  const { options, answer } = mix(rng, [item.right], item.wrong);
  return {
    part: "woordanalogieen", level: item.level, prompt: `${item.a} - ${item.b} = ${item.c} - ?`,
    options: options.map((text) => ({ text })), answer,
    explain: `${item.a} staat tot ${item.b} zoals ${item.c} staat tot ${item.right}.`,
  };
}
