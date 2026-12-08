import { euro, pricing } from "@/lib/site";
export type FaqGroup = { title: string; items: { q: string; a: string }[] };

// Answers describe how the platform works today. Prices and plans are configured in Stripe and shown at checkout,
// so they are deliberately not repeated here.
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
        a: "Het overzicht van vakken kun je zonder account bekijken. Voor oefenvragen, het bijhouden van je voortgang en het opslaan van vragen heb je een gratis account nodig.",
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
        a: "Elk vak heeft vier onderdelen: een volledige samenvatting per onderwerp, de leerdoelen, een overzicht van oude tentamens en oefenvragen per onderwerp. Inhoud wordt per vak gepubliceerd zodra die is gecontroleerd.",
      },
      {
        q: "Hoe wordt de inhoud gecontroleerd?",
        a: "Niets wordt gepubliceerd zonder inhoudelijke controle. Ook materiaal dat met hulp van software is opgesteld, wordt eerst nagekeken voordat het online komt.",
      },
      {
        q: "Mogen jullie oude tentamens publiceren?",
        a: "We tonen alleen tentamenmateriaal waarvoor we toestemming hebben of dat we zelf hebben gemaakt. Bij elk tentamen staat de bron vermeld.",
      },
      {
        q: "Garandeert MijnMedivo dat ik mijn tentamen haal?",
        a: "Nee. MijnMedivo is een studiehulpmiddel naast de colleges en de officiële studiestof, en vervangt die niet. We doen ons best om alles juist en volledig te maken, maar fouten of onvolledigheden kunnen voorkomen. Bij twijfel is de officiële studiestof van de opleiding leidend. Zie ook de algemene voorwaarden.",
      },
      {
        q: "Ik zie een fout in een vraag of samenvatting. Wat nu?",
        a: "Laat het ons weten. Meldingen over inhoud krijgen voorrang, omdat juiste informatie voor ons het belangrijkst is.",
      },
    ],
  },
  {
    title: "Prijzen en betalen",
    items: [
      {
        q: "Wat kost MijnMedivo?",
        a: `Je koopt toegang per vak, eenmalig, voor ${euro(pricing.singleCourse)}. Je houdt ${pricing.accessMonths} maanden toegang vanaf het moment van aankoop, lang genoeg om het vak ook voor de herkansing te gebruiken. Er is nog geen abonnement voor alle vakken: dat volgt zodra alle vakken gevuld zijn. Je betaalt nooit automatisch.`,
      },
      {
        q: "Hoe betaal ik?",
        a: "Betalingen lopen via Stripe, een gespecialiseerde betaalprovider. MijnMedivo ziet en bewaart je betaalgegevens niet.",
      },
      {
        q: "Komt er ook een abonnement?",
        a: "Ja, zodra alle vakken gevuld zijn, komt er een abonnement voor je hele studiejaar. Tot die tijd koop je de vakken los.",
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
