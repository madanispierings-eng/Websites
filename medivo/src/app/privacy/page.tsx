import type { Metadata } from "next";
import Link from "next/link";
import { LegalDoc, type LegalSection } from "@/components/legal-doc";
import { company, selectionOpen } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacyverklaring",
  description: "Welke persoonsgegevens MijnMedivo verwerkt, waarom, met wie en hoe lang, en welke rechten je hebt.",
  alternates: { canonical: "/privacy" },
};

const link = "font-medium text-navy underline underline-offset-2";
const mail = <a href={`mailto:${company.email}`} className={link}>{company.email}</a>;

const sections: LegalSection[] = [
  {
    title: "Wie is verantwoordelijk",
    items: [
      <>
        {company.name} (KvK {company.kvk}), {company.street}, {company.postcode} {company.city}, is
        verantwoordelijk voor de verwerking van je persoonsgegevens. Vragen over privacy stel je via {mail}.
      </>,
    ],
  },
  {
    title: "Welke gegevens we verwerken",
    items: [
      "Accountgegevens: je naam, e-mailadres en een versleuteld wachtwoord. We kunnen je wachtwoord zelf niet inzien.",
      "Studiegegevens die je zelf invult, zoals je studiejaar.",
      selectionOpen
        ? "Gebruik en voortgang: je antwoorden op oefenvragen, afgevinkte leerdoelen, gemarkeerde vragen, bezochte vakken, je resultaten op oefententamens en je scores op de oefentoetsen voor de selectie. Je antwoorden op de studievaardighedenvragenlijst blijven op je eigen apparaat; wij ontvangen die niet. Oefen je voor de selectie zonder account, dan blijven je rondes ook op je apparaat. Ze worden pas opgeslagen als je daarna inlogt."
        : "Gebruik en voortgang: je antwoorden op oefenvragen, afgevinkte leerdoelen, gemarkeerde vragen, bezochte vakken en je resultaten op oefententamens.",
      "Aankopen: welk vak je wanneer hebt gekocht, het bedrag en tot wanneer je toegang hebt. Je betaalgegevens (zoals rekening- of kaartnummer) verwerkt Stripe; die ontvangen wij niet.",
      "Uitnodigingen: je persoonlijke uitnodigingslink, wie jou heeft uitgenodigd en je tegoed. Wie jou uitnodigt, ziet alleen hoeveel vrienden een vak hebben gekocht en niet hun namen.",
      "Berichten die je ons stuurt via het contactformulier of per e-mail.",
      "Reviews die je zelf schrijft over een vak dat je hebt gekocht: je cijfer, je tekst en (als je die invult) de naam die je erbij zet. We tonen een review alleen op de site als jij daarvoor toestemming geeft.",
      "Technische gegevens die nodig zijn om het platform veilig te laten werken, zoals je IP-adres en het tijdstip van inloggen, in logbestanden van onze leveranciers.",
    ],
  },
  {
    title: "Waarom en op welke grond",
    items: [
      "Om je account te beheren, je toegang te geven tot de vakken die je hebt gekocht en je voortgang te tonen. Grondslag: uitvoering van de overeenkomst met jou.",
      "Om betalingen af te handelen en onze administratie bij te houden. Grondslag: uitvoering van de overeenkomst en onze wettelijke (fiscale) bewaarplicht.",
      "Om je e-mails te sturen die bij je account horen, zoals de bevestiging van je e-mailadres, het herstellen van je wachtwoord en de bevestiging van een aankoop. Grondslag: uitvoering van de overeenkomst.",
      "Om je vragen en klachten te beantwoorden. Grondslag: uitvoering van de overeenkomst of ons gerechtvaardigd belang om je te helpen.",
      "Om het platform en de inhoud te beschermen tegen misbruik, zoals het delen van accounts of het verspreiden van inhoud. Grondslag: ons gerechtvaardigd belang.",
      "Om je af en toe aanbiedingen, gratis extra's en studietips te mailen, alleen als je daar zelf een vinkje voor hebt gezet bij het registreren of in je dashboard. Grondslag: toestemming. Je trekt die in met de afmeldlink in elke mail of door het vinkje in je dashboard weg te halen.",
      "We sturen geen nieuwsbrieven of reclame zonder je toestemming en we verkopen je gegevens nooit.",
    ],
  },
  {
    title: "Persoonlijk kenmerk in de inhoud",
    items: [
      "Als je ingelogd bent, tonen we bij de samenvattingen je naam en e-mailadres in een licht kenmerk. Dat is alleen zichtbaar voor jou, op je eigen scherm. Het helpt verspreiding van de inhoud tegen te gaan, omdat een gedeelde kopie of schermafbeelding zo naar een account te herleiden is.",
    ],
  },
  {
    title: "Met wie we gegevens delen",
    items: [
      "Supabase: database en inlogsysteem. Je gegevens staan op servers in Ierland (EU).",
      "Vercel: hosting van de website en anonieme bezoekersstatistieken. Vercel is gevestigd in de Verenigde Staten.",
      "Resend: het versturen van e-mails die bij je account horen, en een melding aan ons als je het contactformulier gebruikt. Resend is gevestigd in de Verenigde Staten.",
      "Apple (iCloud Mail): onze mailbox info@mijnmedivo.nl, waarin e-mails en meldingen van het contactformulier binnenkomen.",
      "Stripe: het afhandelen van betalingen. Stripe verwerkt je betaalgegevens deels als zelfstandig verantwoordelijke, onder zijn eigen privacyverklaring.",
      "YouTube (Google): alleen als je zelf een ingesloten video afspeelt. Daarvoor gebruiken we de privacyvriendelijke variant (youtube-nocookie.com); YouTube laadt pas als je op afspelen klikt.",
      "Met deze partijen hebben we afspraken over de beveiliging en vertrouwelijkheid van je gegevens (verwerkersovereenkomsten). Gaan gegevens naar een land buiten de Europese Economische Ruimte, dan gebeurt dat op basis van de passende waarborgen uit de AVG, zoals het EU-VS Data Privacy Framework of de standaardcontractbepalingen van de Europese Commissie.",
      "We geven je gegevens verder alleen aan anderen als de wet ons daartoe verplicht.",
    ],
  },
  {
    title: "Cookies",
    items: [
      "We gebruiken alleen functionele cookies die nodig zijn om je ingelogd te houden en het platform te laten werken. We gebruiken geen advertentie- of trackingcookies en geen analysediensten die je volgen. Daarom vragen we geen toestemming voor cookies.",
      "Om te zien hoeveel bezoekers de site heeft en welke pagina's ze bekijken, gebruiken we Vercel Web Analytics. Dat werkt zonder cookies en zonder persoonsgegevens: we zien alleen anonieme totalen (zoals aantallen bezoekers per pagina, het land, het type apparaat en via welke website je kwam), nooit wie jij bent.",
    ],
  },
  {
    title: "Hoe lang we gegevens bewaren",
    items: [
      "Je account, studiegegevens en voortgang bewaren we zolang je account bestaat. Je kunt je account zelf verwijderen via je dashboard; deze gegevens worden dan direct verwijderd. Vraag je het ons per e-mail, dan doen we het binnen 30 dagen.",
      "Gegevens over aankopen en betalingen bewaren we 7 jaar, omdat de wet (fiscale bewaarplicht) dat verplicht.",
      "Berichten via het contactformulier of per e-mail bewaren we tot uiterlijk 12 maanden nadat je vraag is afgehandeld.",
      "Reviews bewaren we zolang je account bestaat; verwijder je je account, dan verdwijnen ook je reviews.",
      "Logbestanden met technische gegevens worden door onze leveranciers na korte tijd automatisch verwijderd.",
    ],
  },
  {
    title: "Beveiliging",
    items: [
      "We beveiligen je gegevens met passende maatregelen: verbindingen zijn versleuteld (https), wachtwoorden worden versleuteld opgeslagen en alleen wie dat voor het beheer nodig heeft, heeft toegang tot de gegevens.",
      "Gaat er toch iets mis met je gegevens (een datalek), dan melden we dat waar nodig bij de Autoriteit Persoonsgegevens en, als het risico voor jou groot is, ook bij jou.",
    ],
  },
  {
    title: "Je rechten",
    items: [
      "Je hebt recht op inzage in je gegevens, op correctie en verwijdering, op beperking van de verwerking en op overdracht van je gegevens. Je kunt ook bezwaar maken tegen een verwerking die op ons gerechtvaardigd belang rust.",
      <>
        Je kunt een verzoek sturen naar {mail}. We reageren binnen een maand. Om te voorkomen dat iemand anders jouw gegevens opvraagt,
        kunnen we je vragen te bevestigen dat het verzoek van jou komt, bijvoorbeeld door te mailen vanaf het e-mailadres van je account.
      </>,
      <>
        Ben je niet tevreden over hoe we met je gegevens omgaan, laat het ons dan weten. Je hebt ook het recht een klacht in te dienen bij de{" "}
        <a href="https://autoriteitpersoonsgegevens.nl" className={link} rel="noopener noreferrer" target="_blank">Autoriteit Persoonsgegevens</a>.
      </>,
    ],
  },
  {
    title: "Wijzigingen",
    items: [
      <>
        We kunnen deze privacyverklaring aanpassen, bijvoorbeeld als we een nieuwe leverancier gaan gebruiken. De datum bovenaan laat zien
        wanneer ze voor het laatst is bijgewerkt. Bij belangrijke wijzigingen laten we het je weten. Zie ook de{" "}
        <Link href="/voorwaarden" className={link}>algemene voorwaarden</Link>.
      </>,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Privacyverklaring"
      updated="31 december 2026"
      intro={<p>MijnMedivo gaat zorgvuldig om met je gegevens en verzamelt niet meer dan nodig is om het platform te laten werken. Hieronder lees je precies wat we verwerken, waarom en welke rechten je hebt.</p>}
      sections={sections}
    />
  );
}
