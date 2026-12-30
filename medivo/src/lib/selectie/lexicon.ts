import type { Tier } from "./types";

/**
 * Own word lists. A line is "class theme: pairs"; = means the same, x means the opposite. The two words that
 * match nothing come from other themes of the same class, so a theme holds every word that could be related.
 */
export const pairLines: Record<Tier, string> = {
  1: `
a humeur: blij=vrolijk, boos=kwaad, bang=angstig, droevig=verdrietig, tevreden x ontevreden
a grootte: groot x klein, dik x dun, breed x smal, hoog x laag, lang x kort, diep x ondiep, reusachtig=enorm
a tempo: snel=vlug, snel x langzaam, traag=langzaam
a geluid: stil x luid, luidruchtig=lawaaierig, zacht x hard
a warmte: warm x koud, heet x ijskoud, koel=fris
a geld: arm x rijk, duur x goedkoop, gratis=kosteloos
a uiterlijk: mooi x lelijk, mooi=fraai, schoon x vies, vies=smerig, netjes x slordig
a kracht: sterk x zwak, ziek x gezond, moe=vermoeid, uitgeput=doodmoe
a leeftijd: oud x jong, nieuw x oud, vroeg x laat, modern x ouderwets
a verstand: slim=intelligent, slim x dom, dom=onwetend
a vorm: recht x krom, rond x hoekig, scherp x bot, vlak=plat, glad x ruw
a inhoud: leeg x vol, zwaar x licht, open x dicht
a moeite: makkelijk=eenvoudig, makkelijk x moeilijk, lastig=moeilijk
a smaak: zoet x bitter, lekker=smakelijk, vers x bedorven
a gevaar: veilig x gevaarlijk, veilig x onveilig
a vocht: nat x droog, vochtig=klam, doorweekt=kletsnat
n strijd: oorlog x vrede, ruzie=onenigheid, vriend x vijand, aanval x verdediging, strijd=gevecht
n verloop: begin x einde, start=begin, aankomst x vertrek, ingang x uitgang
n geluk: geluk x pech, plezier=vreugde, verdriet x blijdschap, pret=plezier
n spraak: antwoord x vraag, verhaal=vertelling, gesprek=dialoog
n winst: winst x verlies, overwinning x nederlaag, beloning x straf
n fout: fout=vergissing, waarheid x leugen, bedrog=oplichting
n hulp: hulp=steun, cadeau=geschenk, gift=schenking
n dag: dag x nacht, ochtend x avond, zomer x winter
n woning: huis=woning, kamer=vertrek, kelder x zolder
n werk: baan=beroep, taak=opdracht, pauze=onderbreking, chef=baas
v beweging: rennen=hollen, stijgen x dalen, vallen=tuimelen, vertrekken x aankomen
v handel: kopen x verkopen, geven x nemen, lenen x teruggeven, betalen=afrekenen
v start: beginnen=starten, beginnen x eindigen, stoppen=ophouden, doorgaan x stoppen
v groei: groeien x krimpen, vergroten x verkleinen, toenemen x afnemen
v praat: praten=spreken, praten x zwijgen, roepen=schreeuwen, vragen x antwoorden
v deur: openen x sluiten, dichtdoen=sluiten, duwen x trekken
v strijd: winnen x verliezen, aanvallen x verdedigen, helpen x tegenwerken
v gevoel: lachen x huilen, liefhebben x haten, huilen=wenen
v slaap: slapen x waken, rusten=uitrusten
v maken: maken=vervaardigen, bouwen x slopen, repareren=herstellen, kapotmaken=vernielen
v kijken: kijken=turen, zien=waarnemen, zoeken=speuren, vinden x kwijtraken
v regel: toestaan x verbieden, straffen x belonen`,
  2: `
a humeur: somber=neerslachtig, opgewekt x bedroefd, chagrijnig=nors, uitgelaten=dolblij, gespannen x ontspannen
a moed: dapper x laf, dapper=moedig, stoer=onverschrokken
a eerlijk: eerlijk=oprecht, eerlijk x oneerlijk, trouw x ontrouw, betrouwbaar x onbetrouwbaar
a vriendelijk: vriendelijk=aardig, vriendelijk x vijandig, beleefd x onbeleefd, beleefd=hoffelijk, brutaal=vrijpostig
a ijver: ijverig x lui, ijverig=vlijtig, lui=gemakzuchtig, actief x passief
a geld: gierig x gul, zuinig x verkwistend, gul=vrijgevig, kostbaar=waardevol
a zorg: voorzichtig x roekeloos, voorzichtig=behoedzaam, precies=nauwkeurig, zorgvuldig x slordig
a kans: zeldzaam x algemeen, bijzonder x gewoon, normaal=gebruikelijk, vreemd=merkwaardig
a tijd: tijdelijk x blijvend, plotseling=onverwacht, eeuwig=eindeloos, recent=kortgeleden
a zicht: helder x troebel, zichtbaar x onzichtbaar, duister x licht, doorzichtig=transparant
a bekend: beroemd=bekend, beroemd x onbekend, geheim x openbaar, vertrouwd x vreemd
a nut: nuttig x nutteloos, handig=praktisch, belangrijk=gewichtig, overbodig x noodzakelijk
a trots: trots x beschaamd, verlegen=schuchter, arrogant=verwaand, bescheiden x opschepperig
a stof: hard=stevig, broos=breekbaar, stijf x buigzaam, soepel=lenig
a ruimte: nabij x ver, afgelegen=verlaten, ruim x krap, nauw=krap
n reden: oorzaak x gevolg, reden=motief, doel=bedoeling, resultaat=uitkomst
n hoeveelheid: toename x afname, meerderheid x minderheid, overvloed x tekort, gebrek=tekort
n macht: vrijheid x gevangenschap, leider=aanvoerder, baas x ondergeschikte, opstand=oproer
n gevoel: liefde x haat, angst=vrees, hoop x wanhoop, moed x lafheid, medelijden=deernis
n plan: plan=voornemen, voorstel=suggestie, afspraak=overeenkomst, idee=inval
n les: kennis x onwetendheid, theorie x praktijk, leraar=docent, onderwijs=scholing
n gevaar: gevaar x veiligheid, risico=gevaar, ongeluk=ongeval, ramp=catastrofe
n gewoonte: gewoonte=gebruik, regel x uitzondering, traditie=overlevering
n reis: reis=tocht, bestemming=reisdoel, grens=afscheiding
v mening: goedkeuren x afkeuren, prijzen=loven, prijzen x bekritiseren, bewonderen x verachten
v twijfel: aarzelen=twijfelen, aarzelen x doorzetten, vertrouwen x wantrouwen, vermoeden=gissen
v berg: verbergen=verstoppen, verbergen x tonen, onthullen=openbaren, vertonen=tonen
v uitleg: verklaren=toelichten, uitleggen=verduidelijken, samenvatten x uitwerken, begrijpen=snappen
v hinder: hinderen=belemmeren, hinderen x helpen, voorkomen=verhinderen, storen=lastigvallen
v bezit: bewaren x weggooien, behouden x verliezen, stelen=ontvreemden, verdelen=opsplitsen
v wijzig: veranderen=wijzigen, verbeteren x verslechteren, vernieuwen=moderniseren, vervangen=verwisselen
v samen: verbinden x scheiden, verzamelen x verspreiden, samenvoegen=combineren, ontmoeten=tegenkomen
v keuze: aanvaarden x weigeren, kiezen=uitzoeken, afwijzen=verwerpen
v geheugen: onthouden x vergeten, herinneren=heugen, leren=studeren
v vuur: aansteken x doven, verbranden=verteren, verwarmen x afkoelen`,
  3: `
a humeur: gelaten=berustend, verbitterd=rancuneus, euforisch=dolgelukkig, prikkelbaar=lichtgeraakt, kalm x opgewonden
a eigenzin: koppig=eigenwijs, koppig x meegaand, volgzaam=gehoorzaam, opstandig=rebels
a moed: roekeloos=onbezonnen, weerbaar x kwetsbaar, vastberaden x besluiteloos, resoluut=vastberaden
a vriendelijk: gastvrij x ongastvrij, tactvol=diplomatiek, tactvol x bot, stug=stuurs, hartelijk x afstandelijk
a eerlijk: oprecht x huichelachtig, sluw=geslepen, onbevooroordeeld=onpartijdig, partijdig x neutraal
a spraak: spraakzaam x zwijgzaam, breedsprakig x beknopt, welbespraakt=eloquent, beknopt=bondig
a diepte: oppervlakkig x diepgaand, grondig=diepgaand, vluchtig=oppervlakkig
a tijd: gelijktijdig=simultaan, voortdurend=aanhoudend, ouderwets=achterhaald, voorlopig x definitief
a zeker: vaag x duidelijk, twijfelachtig=dubieus, onweerlegbaar=onbetwistbaar, dubbelzinnig x eenduidig
a rijkdom: schaars x overvloedig, weelderig=overdadig, karig=schraal, sober x luxueus
a kracht: krachtig=robuust, tenger x fors, vermoeid x uitgerust, onuitputtelijk x beperkt
a schuld: schuldig x onschuldig, strafbaar=laakbaar, wettig x onwettig, legaal=wettig
a samenhang: afhankelijk x zelfstandig, verwant=gerelateerd, los x vast, afzonderlijk=apart
a groei: vruchtbaar x dor, welig=uitbundig, volgroeid x onvolgroeid
n oordeel: lof x kritiek, vooroordeel=vooringenomenheid, verwijt=beschuldiging, veroordeling x vrijspraak
n strijd: wapenstilstand=bestand, rivaal=concurrent, bondgenoot x tegenstander, conflict=geschil
n voortgang: vooruitgang x achteruitgang, stilstand x beweging, mislukking x succes, doorbraak=ommekeer
n karakter: hebzucht=inhaligheid, hoogmoed x nederigheid, geduld x ongeduld, wreedheid x mildheid
n bezit: eigendom=bezit, schuld x tegoed, erfenis=nalatenschap, armoede x welvaart
n begin: oorsprong=herkomst, voorganger x opvolger, inleiding x slot, aanleiding=beweegreden
n deel: geheel x onderdeel, fragment=brokstuk, bijlage=aanhangsel, toevoeging x weglating
n orde: chaos x orde, wanorde=chaos, evenwicht=balans, volgorde=rangschikking
n macht: gezag=autoriteit, onderdrukking x bevrijding, heerser=vorst, invloed=impact
n spraak: gerucht=roddel, belofte=toezegging, betoog=pleidooi
v mening: toejuichen x afkeuren, onderschatten x overschatten, betwisten=aanvechten, bevestigen x ontkennen
v kracht: versterken x verzwakken, bezwijken=instorten, volharden x opgeven, uitputten=afmatten
v berg: verzwijgen=achterhouden, bekennen x ontkennen, camoufleren=maskeren, onthullen x verhullen
v tempo: versnellen x vertragen, uitstellen=opschorten, haasten x treuzelen, verlengen x verkorten
v strijd: verzoenen=bijleggen, uitdagen=provoceren, capituleren=zwichten
v zorg: verwaarlozen x verzorgen, beschermen=behoeden, verplegen=verzorgen, bedreigen x beschermen
v hoeveel: verminderen=reduceren, vermeerderen x verminderen, aanvullen=completeren, uitbreiden x inperken
v onderzoek: onderzoeken=bestuderen, ontdekken=opsporen, toetsen=beproeven, controleren=nagaan
v ruimte: betreden x verlaten, omringen=insluiten, doorkruisen=oversteken
v regel: naleven x overtreden, afschaffen x invoeren, opleggen=verplichten, vrijstellen=ontheffen`,
  4: `
a kans: plausibel=aannemelijk, sporadisch=incidenteel, sporadisch x veelvuldig, uitzonderlijk x alledaags
a zeker: ambigu=dubbelzinnig, evident=vanzelfsprekend, expliciet x impliciet, hypothetisch=verondersteld
a vorm: homogeen x heterogeen, symmetrisch x asymmetrisch, concaaf x convex, uniform=gelijkvormig
a tijd: chronisch=langdurig, acuut x chronisch, anachronistisch=ouderwets, tijdloos x modieus
a belang: cruciaal=doorslaggevend, marginaal=onbeduidend, essentieel x bijkomstig, prominent=vooraanstaand
a denken: rationeel x irrationeel, abstract x concreet, objectief x subjectief, naïef=argeloos
a houding: arrogant x nederig, nonchalant=achteloos, sceptisch x goedgelovig, onverstoorbaar=stoïcijns, tolerant x onverdraagzaam
a ijver: ambitieus=eerzuchtig, energiek x futloos, gedreven=bevlogen, apathisch=lusteloos
a ruimte: extern x intern, centraal x perifeer, verticaal x horizontaal, aangrenzend=belendend
a stof: poreus=doorlatend, vloeibaar x vast, elastisch=rekbaar, giftig=toxisch
a moreel: corrupt x integer, meedogenloos=genadeloos, wreed x barmhartig, altruïstisch x egoïstisch
a kwaliteit: superieur x inferieur, gebrekkig=ondeugdelijk, voortreffelijk=excellent, abominabel=erbarmelijk
a bron: authentiek x nagemaakt, kunstmatig x natuurlijk, synthetisch=kunstmatig, aangeboren x verworven
a oorzaak: causaal=oorzakelijk, willekeurig=arbitrair, willekeurig x systematisch, spontaan x gepland
n overleg: consensus=overeenstemming, consensus x onenigheid, compromis=tussenoplossing, impasse=patstelling
n gevoel: empathie=inlevingsvermogen, aversie=afkeer, sympathie x antipathie, euforie=gelukzaligheid
n denken: hypothese=veronderstelling, feit x fictie, paradox=tegenstrijdigheid, dilemma=tweestrijd
n geld: inflatie x deflatie, subsidie=toelage, vraag x aanbod, export x import
n tijd: verleden x toekomst, tijdperk=era, periode=tijdvak, begin x voltooiing
n verdrag: verdrag=pact, schending=inbreuk, sanctie=strafmaatregel, privilege=voorrecht
n ziekte: symptoom=ziekteverschijnsel, genezing x verergering, besmetting=infectie, verdoving=anesthesie
n taal: proza x poëzie, citaat=aanhaling, synoniem x antoniem, metafoor=beeldspraak
n vorm: maximum x minimum, omtrek=contour, top x voet, voorzijde x achterzijde
n macht: monarch=vorst, democratie x dictatuur, volmacht=machtiging, ballingschap=verbanning
v mening: bagatelliseren x overdrijven, insinueren=suggereren, bewieroken=ophemelen, minachten x respecteren
v invloed: stimuleren x ontmoedigen, manipuleren=beïnvloeden, overreden=overhalen, aanwakkeren x temperen
v bewijs: weerleggen=ontkrachten, weerleggen x bevestigen, aantonen=bewijzen, concluderen=afleiden
v samen: integreren=inpassen, isoleren=afzonderen, fuseren x splitsen, coördineren=afstemmen
v tijd: anticiperen=vooruitlopen, continueren=voortzetten, onderbreken x voortzetten, stagneren=stilvallen
v berg: veinzen=voorwenden, ontmaskeren=doorzien, verdoezelen=verbloemen, publiceren x geheimhouden
v regel: legaliseren x verbieden, benoemen x ontslaan, delegeren=overdragen, saboteren=tegenwerken
v hoeveel: escaleren x bedaren, compenseren=vereffenen, accumuleren=ophopen, halveren x verdubbelen
v geest: concentreren x verslappen, analyseren=ontleden, fantaseren=fabuleren, verifiëren=nagaan
v beweging: roteren=draaien, oscilleren=schommelen, convergeren x divergeren, evacueren=ontruimen`,
  5: `
a zeker: pertinent=beslist, apocrief=twijfelachtig, onomstotelijk=onweerlegbaar, precair=hachelijk
a duur: efemeer=kortstondig, efemeer x blijvend, perpetueel=onophoudelijk, abrupt x geleidelijk, latent x manifest
a taal: laconiek=droogjes, laconiek x omslachtig, cryptisch=raadselachtig, eloquent=welsprekend, pejoratief=kleinerend
a karakter: flegmatisch=onverstoorbaar, flegmatisch x opvliegend, rancuneus x vergevingsgezind, joviaal=gemoedelijk, obstinaat=halsstarrig
a houding: servicegericht=dienstbaar, servicegericht x onbehulpzaam, onderdanig=serviel, serviel x autoritair, conformistisch x dwars
a denken: empirisch x theoretisch, intuïtief x beredeneerd, coherent=samenhangend, coherent x onsamenhangend, dogmatisch x ruimdenkend
a oordeel: deplorabel=betreurenswaardig, verwerpelijk x lofwaardig, onberispelijk=vlekkeloos, dubieus x onverdacht
a omvang: miniem x aanzienlijk, exorbitant=buitensporig, exorbitant x matig, summier=beknopt, summier x uitgebreid
a stof: volatiel=vluchtig, ductiel=vervormbaar, inert x reactief, hydrofoob x hydrofiel, permeabel=doorlaatbaar
a lichaam: vitaal x krachteloos, letaal=dodelijk, benigne x maligne, corpulent x mager, anemisch=bloedarm
a tekort: deficiënt=tekortschietend, deficiënt x toereikend, redundant=overtollig, redundant x onmisbaar
a stand: aristocratisch=adellijk, elitair x volks, hiërarchisch x gelijkwaardig, wereldlijk x geestelijk
a wil: facultatief x verplicht, imperatief=gebiedend, vrijwillig x gedwongen, optioneel=facultatief
a nieuw: innovatief=vernieuwend, orthodox x vrijzinnig, conservatief x progressief, archaïsch=verouderd
n gevoel: animositeit=vijandigheid, nostalgie=heimwee, melancholie=zwaarmoedigheid, apathie x bevlogenheid, compassie=mededogen
n denken: synthese x analyse, premisse=uitgangspunt, inductie x deductie, axioma=grondstelling, scepsis x goedgelovigheid
n taal: neologisme=nieuwvorming, monoloog x samenspraak
n tijd: interval=tussentijd, dageraad x schemering, continuïteit x onderbreking, vooravond=aanloop
n macht: hegemonie=overheersing, autonomie x afhankelijkheid, coalitie x oppositie, repressie=onderdrukking
n ziekte: remissie x terugval, prognose=vooruitzicht, etiologie=ziekteoorzaak, predispositie=vatbaarheid, immuniteit x ontvankelijkheid
n deel: residu=overblijfsel, segment=geleding, totaliteit x fractie, supplement=aanvulling
n kans: calamiteit=noodsituatie, meevaller=buitenkans, tegenspoed x voorspoed
n gedrag: discretie x loslippigheid, integriteit=onkreukbaarheid, laksheid x strengheid, decadentie=verval
n ruimte: periferie x centrum, zenit x nadir, barrière=versperring
v mening: laken x prijzen, hekelen=bekritiseren, onderschrijven x verwerpen, vergoelijken=goedpraten
v invloed: intimideren=afschrikken, inspireren=bezielen, inhiberen x activeren, induceren=teweegbrengen
v regel: ratificeren=bekrachtigen, annuleren x bevestigen, confisqueren=verbeurdverklaren, gedogen=dulden
v tijd: procrastineren=uitstellen, consolideren=bestendigen, prolongeren=verlengen, prolongeren x beëindigen
v waarde: devalueren x opwaarderen, verkwisten x besparen, investeren=beleggen, amortiseren=afschrijven
v geest: contempleren=overpeinzen, observeren=waarnemen, abstraheren=veralgemenen, ontwarren x verstrikken
v beweging: circuleren=rondgaan, infiltreren=binnendringen, expanderen x inkrimpen, accelereren=versnellen
v samen: polariseren x verbroederen, segregeren x mengen, assisteren=bijstaan`,
};

/** Themes that touch each other: their words never appear together as distractors. */
export const themeClash: string[][] = [
  ["humeur", "vriendelijk", "houding", "karakter", "trots", "eigenzin", "moed", "ijver", "wil", "moreel", "eerlijk", "stand"],
  ["zeker", "zicht", "denken", "verstand", "kans", "bekend", "bron", "oorzaak", "diepte", "taal", "spraak"],
  ["grootte", "ruimte", "omvang", "inhoud", "rijkdom", "hoeveelheid", "tekort", "geld", "vorm", "groei"],
  ["tijd", "duur", "leeftijd", "tempo", "nieuw", "verloop", "voortgang", "begin", "start", "dag"],
  ["kracht", "stof", "lichaam", "smaak", "warmte", "vocht", "geluid", "gevaar"],
  ["kwaliteit", "uiterlijk", "oordeel", "nut", "belang", "zorg", "orde", "schuld", "moeite"],
  ["geluk", "gevoel", "winst", "strijd", "gevaar", "kans"], ["macht", "verdrag", "strijd", "overleg", "gedrag"],
  ["reden", "plan", "denken", "les", "begin"], ["fout", "spraak", "taal", "overleg"], ["hulp", "bezit", "geld", "winst", "hoeveelheid", "deel"],
  ["mening", "praat", "uitleg", "twijfel", "keuze", "bewijs", "geest", "geheugen", "onderzoek", "kijken"],
  ["handel", "bezit", "waarde", "hoeveel", "groei", "wijzig", "samen"], ["hinder", "strijd", "invloed", "regel", "zorg", "kracht"],
  ["beweging", "ruimte", "tempo", "tijd", "start"], ["berg", "deur", "kijken"], ["maken", "wijzig", "vuur"], ["gevoel", "mening", "slaap"],
];

/** Per line: a sentence with A and B, and pairs a>b with two tempting words that do not fit. */
export const analogyGroups: Record<Tier, string> = {
  1: `
Een A gebruik je om te B. | zaag>zagen:hout,scherp; schaar>knippen:papier,kapper; pen>schrijven:inkt,brief; hamer>slaan:spijker,timmerman; mes>snijden:bestek,brood; bezem>vegen:stof,vloer; kwast>verven:muur,schilder; naald>naaien:draad,kleding; oven>bakken:keuken,taart; schop>graven:zand,tuin; liniaal>meten:centimeter,recht; stoel>zitten:tafel,poot; bed>slapen:kussen,nacht; kam>kammen:haar,kapsel; telefoon>bellen:scherm,nummer
Een jong van een A heet een B. | hond>puppy:blaffen,hok; kat>kitten:muis,snorhaar; koe>kalf:melk,stier; paard>veulen:zadel,hengst; schaap>lam:wol,ram; kip>kuiken:ei,haan; varken>big:modder,zeug; geit>bokje:sik,melk; kikker>kikkervisje:vijver,kwaken; vlinder>rups:bloem,vleugel; eend>pul:snavel,sloot; beer>welp:honing,vacht
Een A woont in een B. | vogel>nest:veer,vliegen; bij>korf:honing,steken; spin>web:poten,vlieg; koning>paleis:kroon,troon; monnik>klooster:gebed,pij; vos>hol:staart,kip; paard>stal:ruiter,hoef; nomade>tent:woestijn,kameel; boer>boerderij:tractor,akker
Een A is een deel van een B. | vinger>hand:ring,nagel; teen>voet:schoen,sok; wiel>auto:benzine,rijden; blad>boom:groen,herfst; bladzijde>boek:lezen,schrijver; toets>piano:muziek,pianist; dak>huis:regen,pannen; toren>kasteel:ridder,hoog; veer>vogel:licht,ei; poot>tafel:stoel,hout; zeil>zeilboot:wind,water; letter>woord:pen,lezen; schakel>ketting:goud,hals; etage>flat:lift,trap; schil>appel:fruit,rood
Het tegenovergestelde van A is B. | warm>koud:zon,kachel; dag>nacht:zon,week; groot>klein:reus,lang; begin>einde:start,verhaal; zwart>wit:kleur,donker; geluk>pech:lot,blij; boven>onder:trap,dak; links>rechts:hand,richting; vroeg>laat:ochtend,klok; vol>leeg:glas,water; arm>rijk:geld,bedelaar; lachen>huilen:grap,vrolijk; winnen>verliezen:prijs,wedstrijd; nat>droog:regen,zwemmen
Een A werkt in een B. | arts>ziekenhuis:patiënt,stethoscoop; leraar>school:leerling,bord; bakker>bakkerij:brood,oven; kok>keuken:eten,pan; rechter>rechtbank:toga,wet; acteur>theater:rol,publiek; boer>stal:koe,melk; piloot>cockpit:vliegen,vleugel; mijnwerker>mijn:kolen,helm; tuinman>tuin:schoffel,bloem; bibliothecaris>bibliotheek:boek,lezen; apotheker>apotheek:medicijn,recept
Een A maakt een B. | schrijver>boek:pen,lezer; schilder>schilderij:kwast,museum; bakker>brood:oven,meel; componist>symfonie:orkest,piano; dichter>gedicht:rijm,gevoel; kleermaker>pak:naald,stof; spin>web:insect,poot; fotograaf>foto:lens,licht; architect>ontwerp:huis,potlood; bij>honing:bloem,angel; kok>gerecht:pan,restaurant; filmer>film:bioscoop,camera`,
  2: `
A is een soort B. | roos>bloem:doorn,rood; eik>boom:eikel,bos; trompet>instrument:koper,blazen; zalm>vis:rivier,roze; mus>vogel:nest,klein; hamer>gereedschap:spijker,slaan; aardbei>vrucht:zomer,rood; goud>metaal:ring,duur; blauw>kleur:lucht,verf; voetbal>sport:doel,elftal; stoel>meubel:zitten,hout; jas>kledingstuk:winter,knoop; mier>insect:hoop,klein; tarwe>graan:brood,akker
Veel A samen vormen een B. | boom>bos:blad,hout; soldaat>leger:wapen,oorlog; ster>sterrenstelsel:nacht,telescoop; speler>team:bal,trainer; schip>vloot:zee,kapitein; wolf>roedel:huilen,vacht; bij>zwerm:honing,angel; zanger>koor:lied,podium; koe>kudde:melk,weide; muzikant>orkest:viool,dirigent; kaart>spel:hart,schudden; huis>wijk:dak,bewoner; eiland>archipel:zee,strand; vis>school:water,kieuw
Met een A meet je de B. | thermometer>temperatuur:koorts,graden; klok>tijd:wijzer,uur; weegschaal>massa:kilo,dieet; liniaal>lengte:streep,recht; barometer>luchtdruk:weer,storm; snelheidsmeter>snelheid:auto,weg; kompas>richting:naald,noorden; gradenboog>hoek:cirkel,passer; maatbeker>volume:keuken,water; stappenteller>activiteit:schoen,wandelaar
A in sterke mate is B. | warm>heet:zomer,zon; boos>woedend:ruzie,nors; blij>dolgelukkig:lach,feest; koud>ijzig:winter,sneeuw; moe>uitgeput:slaap,bed; bang>doodsbang:spin,donker; groot>reusachtig:lang,toren; klein>minuscuul:kind,kort; mooi>beeldschoon:spiegel,schilderij; slim>geniaal:school,boek; nat>doorweekt:regen,paraplu; hongerig>uitgehongerd:brood,maag; lelijk>afzichtelijk:masker,heks
Een A werkt niet zonder B. | auto>benzine:garage,weg; zaklamp>batterij:donker,licht; zeilboot>wind:water,haven; kachel>brandstof:warmte,winter; molen>luchtstroom:graan,wieken; fiets>trapkracht:bel,pad; plant>zonlicht:groen,pot; vuur>zuurstof:rook,vlam; radio>elektriciteit:muziek,zender; lichaam>voeding:arm,ziekte
Een A is een ruimte voor B. | garage>auto's:benzine,monteur; stal>paarden:zadel,hooi; bibliotheek>boeken:stilte,lezer; museum>kunst:kaartje,schilder; hangar>vliegtuigen:piloot,startbaan; aquarium>vissen:glas,water; kluis>waardevolle spullen:code,bank; kapel>gebed:priester,klok; gevangenis>gedetineerden:cipier,tralie; volière>vogels:veer,kooitje; archief>documenten:stof,map
Een A is bang voor of vlucht voor een B. | muis>kat:kaas,staart; haas>jager:veld,oor; vlieg>spin:raam,vleugel; dief>politie:buit,nacht; zebra>leeuw:streep,savanne; worm>merel:grond,regen; zeehond>ijsbeer:vis,vacht; sardine>haai:blik,zout`,
  3: `
Een A bestudeert B. | astronoom>sterren:telescoop,nacht; bioloog>leven:laboratorium,natuur; psycholoog>gedrag:divan,praktijk; geoloog>gesteente:hamer,berg; historicus>het verleden:archief,boek; botanicus>planten:tuin,kas; taalkundige>taal:woordenboek,schrijver; meteoroloog>het weer:paraplu,televisie; archeoloog>opgravingen:schep,museum; econoom>markten:geld,bank; entomoloog>insecten:net,vleugel; viroloog>virussen:vaccin,masker
Een A behandelt vooral de B. | cardioloog>hart:bloeddruk,echo; oogarts>ogen:bril,licht; tandarts>gebit:boor,pijn; dermatoloog>huid:zalf,zon; neuroloog>zenuwstelsel:hoofdpijn,scan; orthopeed>botten:gips,krukken; longarts>longen:hoest,roken; nefroloog>nieren:dialyse,urine; kno-arts>keel:slikken,verkoudheid; hepatoloog>lever:alcohol,gal; gastro-enteroloog>darmen:voeding,endoscoop
Bij A hoort het zintuig of orgaan B. | horen>oor:muziek,geluid; zien>oog:kleur,bril; ruiken>neus:parfum,geur; proeven>tong:zout,smaak; voelen>huid:warmte,handschoen; ademen>long:zuurstof,neusgat; denken>hersenen:idee,schedel; pompen>hart:bloed,slag; filteren>nier:urine,water; verteren>maag:honger,voedsel
Zonder B is er sprake van A. | duisternis>licht:nacht,lamp; stilte>geluid:bibliotheek,fluisteren; droogte>regen:woestijn,zand; armoede>geld:bedelaar,schuld; hongersnood>voedsel:maag,oogst; anarchie>gezag:chaos,opstand; verveling>afwisseling:zondag,gapen; blindheid>zicht:stok,hond; vacuüm>lucht:ruimte,pomp; vrede>oorlog:duif,verdrag; dorst>vocht:keel,zomer
Een A gaat vooraf aan een B. | zaad>plant:grond,tuinman; ei>vogel:nest,schaal; bliksem>donder:regen,wolk; schets>schilderij:potlood,lijst; verloving>huwelijk:ring,liefde; repetitie>uitvoering:toneel,applaus; diagnose>behandeling:dokter,ziekte; verkiezing>regering:stem,partij; zaaien>oogsten:boer,akker; inleiding>slot:hoofdstuk,tekst; training>wedstrijd:trainer,veld
Een A leidt een B. | dirigent>orkest:stok,muziek; kapitein>schip:haven,zee; regisseur>film:camera,ster; burgemeester>gemeente:keten,wethouder; generaal>leger:uniform,medaille; directeur>bedrijf:kantoor,winst; hoofdredacteur>krant:nieuws,inkt; trainer>elftal:fluit,veld; abt>klooster:pij,gebed; premier>kabinet:kiezer,torentje; rector>universiteit:student,college; chef-kok>keuken:menu,mes
De hoofdstad van A is B. | Frankrijk>Parijs:Marseille,wijn; Spanje>Madrid:Barcelona,stier; Italië>Rome:Milaan,pizza; Duitsland>Berlijn:München,bier; Portugal>Lissabon:Porto,kust; Oostenrijk>Wenen:Salzburg,Alpen; Turkije>Ankara:Istanbul,tapijt; Zwitserland>Bern:Zürich,kaas; Australië>Canberra:Sydney,kangoeroe; Canada>Ottawa:Toronto,esdoorn; Polen>Warschau:Krakau,Oder; Griekenland>Athene:Kreta,olijf`,
  4: `
Te veel A wordt B. | zuinigheid>gierigheid:geld,spaarpot; zelfvertrouwen>arrogantie:spiegel,succes; dapperheid>roekeloosheid:ridder,gevaar; voorzichtigheid>angst:helm,verkeer; beleefdheid>onderdanigheid:groet,manieren; ordelijkheid>dwangmatigheid:kast,schema; nieuwsgierigheid>bemoeizucht:vraag,krant; vrijgevigheid>verkwisting:cadeau,feest; strengheid>hardvochtigheid:regel,leraar
A leidt tot B. | besmetting>ziekte:bacterie,arts; oefening>vaardigheid:piano,leraar; overbelasting>blessure:sporter,rust; bezuiniging>besparing:minister,geld; slaaptekort>vermoeidheid:bed,wekker; wrijving>warmte:hand,rem; ontbossing>erosie:hout,zaag; vaccinatie>immuniteit:prik,arm; belediging>gekwetstheid:woord,mond; reclame>bekendheid:televisie,folder; vergelijkend onderzoek>inzicht:laboratorium,formulier; uitdroging>dorst:glas,woestijn
A helpt tegen B. | aspirine>pijn:apotheek,tablet; paraplu>regen:wolk,handvat; bril>slechtziendheid:lens,neus; antibioticum>bacteriën:recept,kuur; slot>diefstal:sleutel,deur; airbag>letsel:auto,stuur; dijk>overstroming:schaap,polder; brandblusser>vuur:schuim,rood; zonnebrand>verbranding:strand,fles; koffie>slaperigheid:kopje,boon; isolatie>warmteverlies:muur,dak
A is het omgekeerde van B. | verdampen>condenseren:water,ketel; smelten>stollen:ijs,kaars; inademen>uitademen:long,mond; importeren>exporteren:haven,handel; samenvoegen>splitsen:deel,geheel; coderen>decoderen:geheim,computer; spannen>ontspannen:spier,boog; opladen>ontladen:batterij,stekker; bevriezen>ontdooien:winter,vriezer; inpakken>uitpakken:doos,cadeau; opbouwen>afbreken:muur,steiger; vermenigvuldigen>delen:som,getal
Een A is het geschreven verslag van een B. | notulen>vergadering:voorzitter,agenda; biografie>leven:schrijver,held; logboek>reis:kapitein,schip; proces-verbaal>overtreding:agent,boete; partituur>muziekstuk:orkest,noot; recensie>voorstelling:ster,criticus; patiëntendossier>ziektegeschiedenis:arts,bed; scenario>film:acteur,popcorn; recept>bereiding:kok,smaak
Een A regeert over een B. | koning>koninkrijk:kroon,volk; keizer>keizerrijk:troon,leger; hertog>hertogdom:kasteel,adel; bisschop>bisdom:mijter,kerk; graaf>graafschap:titel,jacht; sultan>sultanaat:tulband,paleis; emir>emiraat:olie,woestijn; prins>prinsdom:bal,sprookje; president>republiek:verkiezing,speech
Een A mist vooral B. | lafaard>moed:gevaar,held; luilak>ijver:bank,slaap; vrek>vrijgevigheid:geld,kluis; leugenaar>eerlijkheid:verhaal,neus; beginner>ervaring:les,start; tiran>mededogen:macht,volk; kluns>handigheid:vaas,scherf; pessimist>hoop:regen,glas; driftkop>zelfbeheersing:ruzie,rood; egoïst>onbaatzuchtigheid:spiegel,ander; wees>ouders:tehuis,kind`,
  5: `
De eenheid van A is B. | kracht>newton:massa,spier; spanning>volt:stekker,stroom; vermogen>watt:lamp,energie; druk>pascal:band,lucht; frequentie>hertz:geluid,trilling; energie>joule:voeding,beweging; stroomsterkte>ampère:draad,lading; weerstand>ohm:koper,schakeling; oppervlakte>hectare:akker,lengte; geluidssterkte>decibel:oor,muziek; stofhoeveelheid>mol:atoom,gewicht
A is een aandoening van de B. | hepatitis>lever:virus,geelzucht; nefritis>nier:urine,dialyse; dermatitis>huid:jeuk,zalf; gastritis>maag:zuur,voeding; encefalitis>hersenen:hoofdpijn,schedel; artritis>gewricht:pijn,knie; myositis>spier:kracht,sport; cystitis>blaas:plassen,bacterie; otitis>oor:geluid,buisje; bronchitis>luchtwegen:hoest,roken; conjunctivitis>oog:druppel,bril; pancreatitis>alvleesklier:insuline,alcohol
A is een B. | insuline>hormoon:suiker,alvleesklier; pepsine>enzym:maag,vertering; hemoglobine>eiwit:bloed,ijzer; morfine>pijnstiller:papaver,verslaving; penicilline>antibioticum:schimmel,bacterie; glucose>suiker:energie,druif; dna>molecuul:cel,helix; femur>bot:been,heup; aorta>bloedvat:hart,klep; dopamine>neurotransmitter:beloning,hersenen; adenine>base:streng,code; neutrofiel>witte bloedcel:infectie,beenmerg
Een A streeft naar B. | advocaat>vrijspraak:toga,wet; wetenschapper>kennis:laboratorium,jas; ondernemer>winst:kantoor,risico; arts>genezing:recept,patiënt; diplomaat>overeenstemming:ambassade,paspoort; lobbyist>invloed:lunch,politiek; atleet>overwinning:baan,schoen; revolutionair>omwenteling:vlag,barricade; pedagoog>ontwikkeling:kind,school; detective>opheldering:vergrootglas,misdaad
A is de vakterm voor B. | hypertensie>hoge bloeddruk:hart,manchet; fractuur>botbreuk:gips,val; dyspneu>kortademigheid:long,trap; hematoom>bloeduitstorting:blauw,stoot; insomnia>slapeloosheid:bed,nacht; myopie>bijziendheid:bril,oog; anorexie>verlies van eetlust:maaltijd,maag; vertigo>duizeligheid:hoogte,evenwicht; pruritus>jeuk:mug,huid; oedeem>vochtophoping:water,been; tachycardie>snelle hartslag:sport,angst; cefalgie>hoofdpijn:stress,aspirine
A is de leer van B. | ethiek>goed en kwaad:filosoof,wet; esthetica>schoonheid:museum,verf; logica>geldig redeneren:puzzel,computer; etymologie>herkomst van woorden:woordenboek,taalles; genealogie>afstamming:stamboom,archief; demografie>bevolking:stad,kaart; semantiek>betekenis:zin,letter; epidemiologie>verspreiding van ziekten:arts,mondkapje; topografie>plaatsen:reis,atlas; chronologie>tijdsvolgorde:klok,jaartal
A verzwakt of vermindert B. | demper>geluid:trompet,motor; rem>snelheid:wiel,pedaal; verdoving>gevoel:naald,tandarts; kritiek>zelfvertrouwen:krant,mening; zonwering>lichtinval:raam,zomer; korting>prijs:winkel,kassa; inflatie>koopkracht:bank,munt; twijfel>overtuiging:vraag,keuze; slijtage>levensduur:band,garage; censuur>meningsuiting:krant,schaar; verdunning>concentratie:water,glas; schaduw>warmte:boom,parasol`,
};

/** Answers of the same line that would fit as well, so they are never offered as a wrong option. */
export const alsoFits: Record<string, string[]> = {
  dak: ["kasteel", "flat"], poot: ["vogel"], letter: ["boek"], etage: ["huis", "kasteel"], toren: ["huis"],
  auto: ["batterij", "elektriciteit", "brandstof", "zuurstof"], zaklamp: ["elektriciteit", "brandstof"], kachel: ["zuurstof", "elektriciteit", "benzine"], molen: ["wind"], zeilboot: ["luchtstroom"],
  plant: ["voeding", "zuurstof"], vuur: ["brandstof", "benzine"], radio: ["batterij"], lichaam: ["zuurstof", "zonlicht"],
  besmetting: ["immuniteit", "vermoeidheid"], slaaptekort: ["ziekte", "blessure"], overbelasting: ["vermoeidheid", "ziekte"], uitdroging: ["ziekte", "vermoeidheid"], oefening: ["vermoeidheid", "blessure", "warmte", "dorst", "inzicht"], reclame: ["inzicht"],
  insuline: ["eiwit", "molecuul"], pepsine: ["eiwit", "molecuul"], hemoglobine: ["molecuul"], morfine: ["molecuul"], penicilline: ["molecuul"], glucose: ["molecuul"], dopamine: ["hormoon", "molecuul"], adenine: ["molecuul"],
  egoïst: ["mededogen", "vrijgevigheid"], tiran: ["onbaatzuchtigheid", "vrijgevigheid", "eerlijkheid", "zelfbeheersing"], vrek: ["onbaatzuchtigheid", "mededogen"], beginner: ["handigheid"], kluns: ["ervaring"],
  kritiek: ["overtuiging"], twijfel: ["zelfvertrouwen"], schaduw: ["lichtinval"], zonwering: ["warmte"], slijtage: ["snelheid"], verdoving: ["snelheid"],
  schrijver: ["gedicht"], dichter: ["boek"], kok: ["brood", "bakkerij"], bakker: ["gerecht", "keuken"], schilder: ["ontwerp"], apotheker: ["ziekenhuis"], boer: ["tuin"],
  wolf: ["kudde"], archief: ["boeken"], bibliotheek: ["documenten"], museum: ["boeken", "documenten"], kluis: ["documenten"],
  duisternis: ["zicht"], vacuüm: ["geluid", "licht"], blindheid: ["licht"], hongersnood: ["vocht", "regen"], droogte: ["vocht"], dorst: ["regen"], zaad: ["bloem"],
  voorzichtigheid: ["dwangmatigheid"], ordelijkheid: ["angst"], strengheid: ["dwangmatigheid"], sardine: ["ijsbeer"], zeehond: ["haai"], muis: ["merel"], antibioticum: ["pijn"], isolatie: ["geluid"],
  arts: ["kennis"], advocaat: ["winst", "invloed"], ondernemer: ["invloed"], diplomaat: ["invloed"], pedagoog: ["kennis"], wetenschapper: ["opheldering", "ontwikkeling"], revolutionair: ["invloed"], detective: ["kennis"],
};
