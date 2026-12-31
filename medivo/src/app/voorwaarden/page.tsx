import type { Metadata } from "next";
import Link from "next/link";
import { LegalDoc, type LegalSection } from "@/components/legal-doc";
import { company, pricing } from "@/lib/site";

export const metadata: Metadata = {
  title: "Algemene voorwaarden",
  description: "De algemene voorwaarden van MijnMedivo voor het gebruik van het platform en de aankoop van toegang tot een vak.",
  alternates: { canonical: "/voorwaarden" },
};

const link = "font-medium text-navy underline underline-offset-2";

const sections: LegalSection[] = [
  {
    title: "Wie wij zijn",
    items: [
      <>
        Deze voorwaarden zijn van {company.name}, ingeschreven bij de Kamer van Koophandel onder nummer{" "}
        {company.kvk}, gevestigd aan {company.street}, {company.postcode} {company.city} (hierna: &quot;MijnMedivo&quot;, &quot;wij&quot;).
      </>,
      <>
        Je bereikt ons via <a href={`mailto:${company.email}`} className={link}>{company.email}</a> of het{" "}
        <Link href="/contact" className={link}>contactformulier</Link>.
      </>,
    ],
  },
  {
    title: "Begrippen",
    items: [
      "Platform: de website mijnmedivo.nl met alle inhoud en functies.",
      "Gebruiker of jij: iedere persoon die een account aanmaakt of het platform gebruikt.",
      "Inhoud: alle samenvattingen, leerdoelen, oefenvragen, oefententamens, uitleg, afbeeldingen en andere materialen op het platform.",
      "Vak: de inhoud die bij één vak van de opleiding hoort en waartoe je los toegang kunt kopen.",
      "Overeenkomst: de afspraak tussen jou en MijnMedivo over het gebruik van het platform en de aankoop van toegang tot een vak.",
    ],
  },
  {
    title: "Toepasselijkheid",
    items: [
      "Deze voorwaarden gelden voor elk gebruik van het platform en voor elke overeenkomst tussen jou en MijnMedivo.",
      "Voordat je een aankoop doet, krijg je deze voorwaarden te zien en ga je er uitdrukkelijk mee akkoord. Na de aankoop sturen we ze je ook per e-mail toe.",
      "Afwijkingen van deze voorwaarden gelden alleen als we die schriftelijk (ook per e-mail) met je hebben afgesproken.",
    ],
  },
  {
    title: "Account",
    items: [
      "Om het platform te gebruiken maak je een account aan met je naam en e-mailadres. Je moet 16 jaar of ouder zijn.",
      "Je account is persoonlijk. Je mag je inloggegevens niet met anderen delen en je bent verantwoordelijk voor wat er via jouw account gebeurt.",
      "Vermoed je dat iemand anders toegang heeft tot je account, wijzig dan direct je wachtwoord en laat het ons weten.",
    ],
  },
  {
    title: "Aanbod, prijs en betaling",
    items: [
      <>
        Je koopt toegang per vak. De prijs staat bij het vak vermeld. Alle
        prijzen zijn in euro&apos;s en het bedrag dat je bij het afrekenen ziet, is het bedrag dat je betaalt.
      </>,
      "Het is een eenmalige betaling. Er is geen abonnement en er wordt nooit automatisch iets afgeschreven.",
      "Betalingen lopen via onze betaalprovider Stripe. De overeenkomst komt tot stand zodra de betaling is gelukt; je krijgt daarvan een bevestiging per e-mail.",
      "Tijdelijke kortingen gelden alleen in de aangegeven periode en niet met terugwerkende kracht.",
      "Vriendenkorting: koop je je eerste vak nadat je via de persoonlijke link van een andere gebruiker bent uitgenodigd, dan krijg je €5 korting. De uitnodiger krijgt na jouw betaling €5 tegoed voor een volgend vak. Per aankoop gaat er samen hooguit €10 af. De korting en het tegoed gelden niet samen met een andere actie.",
      "Tegoed is 12 maanden geldig, persoonlijk en niet inwisselbaar voor geld. Wordt de aankoop van je vriend terugbetaald, dan vervalt het tegoed als je het nog niet hebt gebruikt. Jezelf uitnodigen met een ander account is niet toegestaan; tegoed dat zo is ontstaan, kunnen we intrekken.",
    ],
  },
  {
    title: "Duur van de toegang",
    items: [
      `Na aankoop heb je ${pricing.accessMonths} maanden toegang tot de inhoud van het vak, gerekend vanaf het moment van betaling. Koop je een vak waarvan de inhoud nog niet beschikbaar is, dan gaan de ${pricing.accessMonths} maanden pas in op de dag dat de inhoud beschikbaar komt. Daarna vervalt de toegang automatisch, zonder dat je iets hoeft op te zeggen.`,
      "Inhoud van een vak kan in delen beschikbaar komen. Bij elk vak staat wanneer we verwachten dat de inhoud compleet is; dat is een verwachting en geen toezegging.",
      "We mogen de inhoud tijdens je toegangsperiode bijwerken, aanvullen, verbeteren of herindelen, bijvoorbeeld omdat de opleiding iets verandert.",
    ],
  },
  {
    title: "Herroepingsrecht",
    items: [
      "Bij aankopen op afstand heb je normaal 14 dagen bedenktijd. Bij digitale inhoud die direct beschikbaar komt, vervalt dat recht als je daar vooraf uitdrukkelijk mee instemt.",
      "Bij de afrekenknop staat daarom dat je direct toegang krijgt en dat je herroepingsrecht daarmee vervalt. Door af te rekenen stem je daarmee in en verklaar je dat je weet dat je je herroepingsrecht verliest. Die bevestiging staat ook op het betaalbewijs dat je per e-mail ontvangt.",
      "Wil je die toestemming niet geven, rond de aankoop dan niet af. Je wettelijke rechten bij een gebrekkige dienst (artikel 10) blijven altijd gelden.",
    ],
  },
  {
    title: "Wat MijnMedivo wel en niet is",
    items: [
      "MijnMedivo is een onafhankelijk studiehulpmiddel. We zijn niet verbonden aan en niet goedgekeurd door de Universiteit Leiden, het LUMC of een andere onderwijsinstelling.",
      "De inhoud is bedoeld als aanvulling op de colleges, werkgroepen en de officiële studiestof van je opleiding, en vervangt die niet. Bij verschillen of twijfel is de officiële studiestof van de opleiding altijd leidend.",
      "We stellen de inhoud zorgvuldig samen en controleren die, maar we kunnen niet garanderen dat alles foutloos, volledig en actueel is. Oefenvragen en oefententamens zijn een oefening en geven geen voorspelling van de vragen of de uitslag van een echt tentamen.",
      "MijnMedivo garandeert geen studieresultaat. Of je een tentamen haalt, hangt af van vele factoren waarop wij geen invloed hebben, zoals je eigen voorbereiding en de inhoud en beoordeling van het tentamen.",
      "De inhoud is bedoeld voor onderwijs en geen medisch advies. Gebruik haar niet voor beslissingen over de behandeling van patiënten of je eigen gezondheid.",
    ],
  },
  {
    title: "Fouten in de inhoud",
    items: [
      <>
        Zie je een fout, meld die dan via het <Link href="/contact" className={link}>contactformulier</Link>. We kijken er zo snel mogelijk
        naar en verbeteren de inhoud waar nodig.
      </>,
      "Een fout of onvolledigheid in de inhoud geeft geen recht op schadevergoeding. Is een vak in zijn geheel duidelijk niet bruikbaar, neem dan contact op; we zoeken dan samen naar een oplossing, zoals een gedeeltelijke of volledige terugbetaling.",
    ],
  },
  {
    title: "Aansprakelijkheid",
    items: [
      "MijnMedivo is niet aansprakelijk voor schade die ontstaat doordat je de inhoud gebruikt of erop vertrouwt, waaronder schade door het niet halen van een tentamen, studievertraging of gemiste kansen.",
      "Als MijnMedivo toch aansprakelijk is, is die aansprakelijkheid in totaal beperkt tot het bedrag dat je voor het betreffende vak hebt betaald.",
      "MijnMedivo is niet aansprakelijk voor indirecte schade of gevolgschade.",
      "De beperkingen in dit artikel gelden niet als de schade het gevolg is van opzet of bewuste roekeloosheid van MijnMedivo, en doen niets af aan rechten die je als consument volgens de wet altijd hebt.",
      "We doen ons best om het platform altijd bereikbaar te houden, maar kunnen niet garanderen dat het zonder onderbreking werkt, bijvoorbeeld bij onderhoud of storingen bij onze leveranciers. Daarvoor zijn we niet aansprakelijk.",
    ],
  },
  {
    title: "Intellectueel eigendom",
    items: [
      "Alle rechten op de inhoud en de vormgeving van het platform liggen bij MijnMedivo of bij de makers die we vermelden. Afbeeldingen van derden gebruiken we onder hun licentie; de bron staat erbij.",
      "Je krijgt een persoonlijk, niet-overdraagbaar recht om de inhoud tijdens je toegangsperiode voor je eigen studie te gebruiken.",
      "Je mag de inhoud niet kopiëren, doorsturen, delen, verkopen, publiceren of op een andere manier beschikbaar maken voor anderen, ook niet gedeeltelijk of in bewerkte vorm. De inhoud is voorzien van een persoonlijk kenmerk (je naam en e-mailadres) waarmee verspreide kopieën te herleiden zijn.",
      "Het is niet toegestaan de inhoud geautomatiseerd te verzamelen (scrapen) of te gebruiken om een AI-model te trainen.",
      <>
        Denk je dat er inhoud op het platform staat waarop jij rechten hebt? Meld het via{" "}
        <a href={`mailto:${company.email}`} className={link}>{company.email}</a>. We bekijken elke melding binnen vijf werkdagen en
        halen inhoud waar nodig direct weg.
      </>,
    ],
  },
  {
    title: "Delen en doorverkopen",
    items: [
      "Je mag inhoud van MijnMedivo niet doorsturen, delen in groepsapps, gedeelde mappen of sociale media, en niet plaatsen op sites zoals Studeersnel, Stuvia of vergelijkbare platforms. Dat geldt ook voor gedeelten, bewerkingen, samenvattingen ervan, foto's en screenshots.",
      "Op de inhoud staat een persoonlijk kenmerk met je naam en e-mailadres. Daarmee is elke kopie naar jouw account te herleiden.",
      "Bij overtreding blokkeren we je account direct en beëindigen we je toegang tot alle vakken, zonder terugbetaling.",
      "We laten de gedeelde inhoud verwijderen via het betreffende platform of de betreffende dienst.",
      "We kunnen de schade die we door de verspreiding lijden, zoals gemiste verkopen en de kosten om de inhoud te laten verwijderen, op je verhalen.",
    ],
  },
  {
    title: "Misbruik en beëindiging",
    items: [
      "Houd je je niet aan deze voorwaarden, bijvoorbeeld door je account te delen of inhoud te verspreiden, dan mogen we je toegang (tijdelijk) blokkeren of je account beëindigen, zonder terugbetaling.",
      "Je kunt je account altijd laten verwijderen via het contactformulier of per e-mail. Toegang die je al hebt gekocht vervalt dan; dat geeft geen recht op terugbetaling.",
    ],
  },
  {
    title: "Privacy",
    items: [
      <>
        We gaan zorgvuldig om met je persoonsgegevens. Hoe we dat doen, lees je in de{" "}
        <Link href="/privacy" className={link}>privacyverklaring</Link>.
      </>,
    ],
  },
  {
    title: "Klachten",
    items: [
      <>
        Heb je een klacht, stuur die dan met een duidelijke omschrijving naar{" "}
        <a href={`mailto:${company.email}`} className={link}>{company.email}</a>.
      </>,
      "We bevestigen je klacht en geven binnen 14 dagen inhoudelijk antwoord. Hebben we meer tijd nodig, dan laten we je dat binnen die termijn weten, met een indicatie van wanneer je antwoord krijgt.",
      "Komen we er samen niet uit, dan kun je het geschil voorleggen aan de bevoegde rechter.",
    ],
  },
  {
    title: "Wijzigingen",
    items: [
      "We mogen deze voorwaarden wijzigen. Belangrijke wijzigingen laten we je vooraf per e-mail of op het platform weten.",
      "Een wijziging geldt niet voor toegang die je al hebt gekocht, tenzij de wijziging in je voordeel is.",
    ],
  },
  {
    title: "Toepasselijk recht",
    items: [
      "Op deze voorwaarden en elke overeenkomst met MijnMedivo is Nederlands recht van toepassing.",
      "Als een bepaling uit deze voorwaarden niet geldig is, blijven de andere bepalingen gewoon van kracht.",
    ],
  },
];

export default function VoorwaardenPage() {
  return (
    <LegalDoc
      title="Algemene voorwaarden"
      updated="31 december 2026"
      intro={<p>Hierin staat wat je van MijnMedivo mag verwachten en welke afspraken gelden als je het platform gebruikt of toegang tot een vak koopt.</p>}
      sections={sections}
    />
  );
}
