import { pricing, site } from "@/lib/site";
export type FaqGroup = { title: string; items: { q: string; a: string }[] };

// Answers describe how the platform works today. Prices differ per course and can carry a temporary discount,
// so they are shown on the course page and at checkout, not repeated here.
export const faq: FaqGroup[] = [
  {
    title: "Toegang en account",
    items: [
      {
        q: "Voor wie is MijnMedivo bedoeld?",
        a: "MijnMedivo is gemaakt voor studenten in de bachelor Geneeskunde aan de Universiteit Leiden. Het platform volgt de vakken van jaar 1 tot en met 3.",
      },
      {
        q: "Heb ik een account nodig?",
        a: "Welke vakken er zijn en wat er per vak in zit, bekijk je zonder account. Om een vak te kopen maak je een account aan. Daarin wordt ook je voortgang bewaard: welke leerdoelen je hebt afgevinkt, welke vragen je hebt gemaakt en hoe het gaat met je flashcards.",
      },
      {
        q: "Werkt MijnMedivo op mijn telefoon?",
        a: "Ja. Alle onderdelen, ook het oefenen van vragen, werken in de browser op telefoon, tablet en laptop. Je hoeft niets te installeren.",
      },
      {
        q: "Is MijnMedivo verbonden aan de Universiteit Leiden of het LUMC?",
        a: "Nee. MijnMedivo is een onafhankelijk studieplatform. We volgen de opbouw van de bachelor, maar zijn niet verbonden aan of goedgekeurd door de universiteit of het LUMC.",
      },
    ],
  },
  {
    title: "Inhoud",
    items: [
      {
        q: "Wat vind ik per vak?",
        a: "Per vak precies wat je nodig hebt om het tentamen te halen, en dat verschilt dus per vak. Bij elk vak hoort een volledige samenvatting van de colleges, de leerdoelen, oefententamens in de vorm van het echte tentamen, flashcards en oefenvragen per onderwerp, steeds met uitleg. Vraagt een vak meer, dan komt dat erbij, zoals de kernmedicatielijst, de ziektebeelden, anatomie op platen of de micro-organismen met beeldherkenning. Op de pagina van elk vak zie je precies wat erin zit.",
      },
      {
        q: "Sluit de inhoud aan op mijn tentamen?",
        a: "Ja, daar is alles op gericht. We werken vanuit het lesmateriaal en de leerdoelen van het huidige studiejaar, en de oefententamens hebben dezelfde opbouw en vraagtypen als het echte tentamen. Bij elke vraag lees je waarom het goede antwoord klopt.",
      },
      {
        q: "Is een vak al compleet als ik het koop?",
        a: "Op de pagina van het vak zie je wat er nu in zit. Komt er na je aankoop nog iets bij, dan krijg je dat zonder extra kosten. We publiceren alleen inhoud die is gecontroleerd.",
      },
      {
        q: "Hoe wordt de inhoud gecontroleerd?",
        a: "Niets wordt gepubliceerd zonder inhoudelijke controle. Ook materiaal dat met hulp van software is opgesteld, wordt eerst nagekeken voordat het online komt.",
      },
      {
        q: "Zijn de oefententamens echte tentamens van de opleiding?",
        a: "De oefententamens zijn opgebouwd zoals het echte tentamen: dezelfde onderwerpen, verdeling en vraagtypen. Vragen van de opleiding zelf gebruiken we alleen als we daar toestemming voor hebben; de rest maken we zelf op basis van de stof.",
      },
      {
        q: "Garandeert MijnMedivo dat ik mijn tentamen haal?",
        a: "Nee. MijnMedivo is een studiehulpmiddel naast de colleges en de officiële studiestof, en vervangt die niet. We doen ons best om alles juist en volledig te maken, maar fouten of onvolledigheden kunnen voorkomen. Bij twijfel is de officiële studiestof van de opleiding leidend. Zie ook de algemene voorwaarden.",
      },
      {
        q: "Ik zie een fout in een vraag of samenvatting. Wat nu?",
        a: `Mail het naar ${site.email} of gebruik het contactformulier, en noem het vak en de vraag of het hoofdstuk. Meldingen over inhoud krijgen voorrang, omdat juiste informatie voor ons het belangrijkst is.`,
      },
    ],
  },
  {
    title: "Prijzen en betalen",
    items: [
      {
        q: "Wat kost MijnMedivo?",
        a: `Je koopt een vak los, met een eenmalige betaling. De prijs staat bij het vak. Daarmee heb je ${pricing.accessMonths} maanden toegang, genoeg voor het vak en het tentamen. Daarna stopt de toegang vanzelf: er is geen abonnement en je betaalt nooit automatisch.`,
      },
      {
        q: "Zijn er kortingen?",
        a: "Soms, bijvoorbeeld een lanceerkorting in de eerste week dat een vak te koop is. De korting en tot wanneer die geldt, staan dan bij het vak.",
      },
      {
        q: "Hoe betaal ik?",
        a: "Betalingen lopen via Stripe, een gespecialiseerde betaalprovider. MijnMedivo ziet en bewaart je betaalgegevens niet. Na de betaling heb je direct toegang en krijg je een betaalbewijs per e-mail.",
      },
      {
        q: "Kan ik mijn geld terugkrijgen?",
        a: "Omdat je direct na de betaling toegang krijgt, vervalt het wettelijke herroepingsrecht; daar stem je mee in bij het afrekenen. Werkt er iets niet of klopt er iets niet, mail ons dan, dan lossen we het op. Zie ook de algemene voorwaarden.",
      },
      {
        q: "Komt er ook een abonnement?",
        a: "Dat is het plan, zodra alle vakken gevuld zijn. Tot die tijd koop je de vakken los.",
      },
    ],
  },
  {
    title: "Privacy en gegevens",
    items: [
      {
        q: "Welke gegevens bewaren jullie?",
        a: "Alleen wat nodig is om het platform te laten werken: je naam, e-mailadres, je studievoortgang en welke vakken je hebt gekocht. We verkopen geen gegevens.",
      },
      {
        q: "Kan ik mijn account verwijderen?",
        a: "Ja. Dat doe je zelf onderaan je dashboard, bij Account verwijderen. Je profiel en je voortgang worden dan direct verwijderd. Gegevens die we wettelijk moeten bewaren, zoals factuurgegevens, blijven alleen zo lang als de wet voorschrijft.",
      },
    ],
  },
];
