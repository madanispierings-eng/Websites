export const site = {
  name: "MijnMedivo",
  description:
    "Oefententamens op basis van oude tentamenvragen, oefenvragen met uitleg, samenvattingen en leerdoelen voor alle vakken van de bachelor Geneeskunde aan de Universiteit Leiden.",
  nav: [
    { href: "/", label: "Home" },
    { href: "/vakken", label: "Vakken" },
    { href: "/over-ons", label: "Over ons" },
    { href: "/veelgestelde-vragen", label: "Veelgestelde vragen" },
    { href: "/contact", label: "Contact" },
  ],
  email: "info@mijnmedivo.nl",
  socials: [
    { network: "instagram", label: "MijnMedivo op Instagram", href: "https://www.instagram.com/mijnmedivo.nl/" },
    { network: "tiktok", label: "MijnMedivo op TikTok", href: "https://www.tiktok.com/@mijnmedivo" },
    { network: "linkedin", label: "MijnMedivo op LinkedIn", href: "https://www.linkedin.com/company/mijnmedivo/" },
  ],
  disclaimer:
    "MijnMedivo is een onafhankelijk studieplatform en is niet verbonden aan of goedgekeurd door de Universiteit Leiden of het LUMC. De inhoud is een studiehulpmiddel en vervangt de colleges en de officiële studiestof niet; aan de inhoud kunnen geen rechten worden ontleend.",
} as const;

/** Company details, required on the site by law (art. 3:15d BW). One place to change them. */
export const company = {
  name: "MijnMedivo",
  kvk: "42237720",
  street: "Kloksteeg 2a",
  postcode: "2311 SL",
  city: "Leiden",
  email: "info@mijnmedivo.nl",
  // Fill in once known; shown wherever company details appear.
  vatId: "NL005609062B31" as string | null,
} as const;

export const companyLine = [
  company.name,
  `KvK ${company.kvk}`,
  `${company.street}, ${company.postcode} ${company.city}`,
  company.vatId ? `btw-id ${company.vatId}` : null,
].filter(Boolean).join(" · ");

export const photoCredits = [
  { file: "leiden-universiteit.webp", what: "Universiteitsgebouw in Leiden", author: "Job Vermeulen", url: "https://unsplash.com/photos/1uGA4uP_c2E" },
  { file: "lumc.webp", what: "LUMC in Leiden", author: "Vysotsky", url: "https://commons.wikimedia.org/wiki/File:LUMC2.JPG", license: "CC BY-SA 3.0, Wikimedia Commons" },
  { file: "lumc-poortgebouw.webp", what: "Poortgebouw van het LUMC", author: "Tubantia", url: "https://commons.wikimedia.org/wiki/File:Poortgebouw_LUMC_Leiden.jpg", license: "CC BY-SA 3.0, Wikimedia Commons" },
  { file: "medicatie.webp", what: "Medicatie", author: "freestocks", url: "https://unsplash.com/photos/nss2eRzQwgw" },
  { file: "microscoop.webp", what: "Microscoop", author: "Logan Gutierrez", url: "https://unsplash.com/photos/Rl9bIWKCVF0" },
  { file: "hartmodel.webp", what: "Anatomisch hartmodel", author: "Ali Hajiluyi", url: "https://unsplash.com/photos/MhFJNz_D8t4" },
  { file: "vakken/van-cel-tot-molecuul.webp", what: "DNA-dubbele helix", author: "Warren Umoh", url: "https://unsplash.com/photos/-qycBqByWIY" },
  { file: "vakken/van-mens-tot-cel.webp", what: "Cellen onder de fluorescentiemicroscoop", author: "National Cancer Institute", url: "https://unsplash.com/photos/W2OVh2w2Kpo" },
  { file: "vakken/van-basis-tot-homeostase.webp", what: "Bloeddrukmeting", author: "Julia Taubitz", url: "https://unsplash.com/photos/vN5s_G5SPkY" },
  { file: "vakken/sturing-en-stofwisseling.webp", what: "Glucosemeter", author: "Jane Korsak", url: "https://unsplash.com/photos/BlgBBf_b_94" },
  { file: "vakken/hersenen-en-aansturing.webp", what: "MRI-beelden van de hersenen", author: "National Cancer Institute", url: "https://unsplash.com/photos/BDKid0yJcAk" },
  { file: "vakken/mechanisms-of-disease-1.webp", what: "Bacteriekweek op een kweekplaat", author: "Adrian Lange", url: "https://unsplash.com/photos/Wk902ZLaA7M" },
  { file: "vakken/mechanisms-of-disease-2.webp", what: "Histologische coupe van plaveiselepitheel", author: "Bioscience Image Library by Fayette Reynolds", url: "https://unsplash.com/photos/GAGetw-WkHs" },
  { file: "vakken/vraagstukken-buik.webp", what: "Echografie", author: "Green Country Ultrasound LLC", url: "https://unsplash.com/photos/-dQRBFWd-ok" },
  { file: "vakken/vraagstukken-bewegen.webp", what: "Modellen van het kniegewricht", author: "CHUTTERSNAP", url: "https://unsplash.com/photos/Iq7CXTzBNbQ" },
  { file: "vakken/vraagstukken-voortplanting-en-vroege-levensfasen.webp", what: "Pasgeborene op de weegschaal", author: "Christian Bowen", url: "https://unsplash.com/photos/I0ItPtIsVEE" },
  { file: "vakken/vraagstukken-psychische-gezondheid-en-hormonen.webp", what: "Gesprek met een hulpverlener", author: "Vitaly Gariev", url: "https://unsplash.com/photos/m-82PNzgFq4" },
  { file: "vakken/vraagstukken-latere-levensfasen.webp", what: "Handen van een oudere op een wandelstok", author: "Alexas_Fotos", url: "https://unsplash.com/photos/6W1voPFLfrc" },
  { file: "vakken/vraagstukken-spoedeisende-zorg.webp", what: "Ambulance onderweg", author: "Ian Taylor", url: "https://unsplash.com/photos/4hWvAJP8ofM" },
  { file: "onderdelen/samenvatting.webp", what: "open boek", author: "Olga Tutunaru", url: "https://unsplash.com/photos/JMATuFkXeHU" },
  { file: "onderdelen/leerdoelen.webp", what: "afvinklijst", author: "Jakub Żerdzicki", url: "https://unsplash.com/photos/fXlL5I0IvK0" },
  { file: "onderdelen/tentamens.webp", what: "antwoordformulier", author: "Nguyen Dang Hoang Nhu", url: "https://unsplash.com/photos/cbEvoHbJnIE" },
  { file: "onderdelen/flashcards.webp", what: "stapel kaartjes", author: "Kate Trysh", url: "https://unsplash.com/photos/WX5jK0BT5JQ" },
  { file: "onderdelen/oefenen.webp", what: "stethoscoop op studieboeken", author: "Bermix Studio", url: "https://unsplash.com/photos/vT-Hkq0_FBU" },
  { file: "onderdelen/kernmedicatie.webp", what: "medicijnen uit een potje", author: "Towfiqu barbhuiya", url: "https://unsplash.com/photos/w8p9cQDLX7I" },
  { file: "onderdelen/kernmedicatie-uitleg.webp", what: "apotheker bij de medicijnkast", author: "National Cancer Institute", url: "https://unsplash.com/photos/byGTytEGjBo" },
  { file: "onderdelen/ziektebeelden.webp", what: "iemand met buikpijn", author: "Sasun Bughdaryan", url: "https://unsplash.com/photos/_cJT-w00-VE" },
  { file: "onderdelen/micro-organismen.webp", what: "kweekplaten met bacteriekolonies", author: "masakazu sasaki", url: "https://unsplash.com/photos/8RlYfDUtOkw" },
  { file: "onderdelen/micro-organismen-overzicht.webp", what: "petrischaal met kolonies", author: "Michael Schiffer", url: "https://unsplash.com/photos/13UugSL9q7A" },
  { file: "onderdelen/micro-organismen-herkenning.webp", what: "objectieven van een microscoop", author: "Yassine Khalfalli", url: "https://unsplash.com/photos/_c70Nhh6p44" },
  { file: "onderdelen/anatomie.webp", what: "plaat van de a. mesenterica superior (publiek domein)", author: "Carl Toldt, An Atlas of Human Anatomy (1919)", url: "https://archive.org/details/atlasofhumananat56told" },
] as const;

/**
 * Pricing, shown on the course pages and the paywall. One place to change it.
 * For now students buy a single course; a subscription follows once every course is filled.
 */
export const pricing = {
  singleCourse: 34.99,
  /** Courses with their own regular price (slug → euro). */
  perCourse: {} as Record<string, number>,
  accessMonths: 4,
  singleCourseTerms: "eenmalig",
} as const;

/** Courses with content that are not sold yet: shown as "Binnenkort te koop" (slugs). */
export const comingSoon: readonly string[] = [];

/**
 * Courses that are for sale while their content is still being finished: buyers see "Binnenkort beschikbaar"
 * instead of the parts of the course (admins still see everything). Remove a slug to release the content.
 */
export const contentSoon: readonly string[] = ["vraagstukken-voortplanting-en-vroege-levensfasen", "van-basis-tot-homeostase"];

/**
 * Launch offers: a discount on a course during its first days on sale (slug → offer).
 * `start` is an ISO date, from midnight Amsterdam time; the offer runs for `days` days.
 * Give either `percent` off the regular price, or a fixed offer `price` in euro (the percentage shown is then
 * rounded down, so it never overstates the discount).
 */
export const launchOffers: Record<string, { start: string; days: number } & ({ percent: number } | { price: number })> = {
  "mechanisms-of-disease-1": { start: "2026-12-10", days: 11, price: 24.99 },
  "mechanisms-of-disease-2": { start: "2026-12-10", days: 11, price: 24.99 },
  "vraagstukken-buik": { start: "2026-12-12", days: 11, price: 24.99 },
};

export function euro(amount: number) {
  return `€\u00a0${amount.toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** The current price of one course, with its launch discount applied while the offer runs. */
export function coursePrice(slug: string, now: Date = new Date()) {
  const base = pricing.perCourse[slug] ?? pricing.singleCourse;
  const baseCents = Math.round(base * 100);
  const offer = launchOffers[slug];
  if (offer) {
    const start = new Date(`${offer.start}T00:00:00+01:00`);
    const end = new Date(start.getTime() + offer.days * 86_400_000);
    if (now >= start && now < end) {
      const cents = "price" in offer ? Math.round(offer.price * 100) : Math.floor((baseCents * (100 - offer.percent)) / 100);
      const percent = "price" in offer ? Math.floor(((baseCents - cents) * 100) / baseCents) : offer.percent;
      const untilLabel = new Date(end.getTime() - 1).toLocaleDateString("nl-NL", { day: "numeric", month: "long", timeZone: "Europe/Amsterdam" });
      return { price: euro(cents / 100), original: euro(base), percent, until: end, untilLabel, cents };
    }
  }
  return { price: euro(base), original: null, percent: 0, until: null, untilLabel: null, cents: baseCents };
}

/** Where "Koop dit vak" leads: the checkout page, via registration for someone without an account. */
export function buyHref(slug: string, signedIn: boolean) {
  const kopen = `/vakken/${slug}/kopen`;
  return signedIn ? kopen : `/registreren?volgende=${encodeURIComponent(kopen)}`;
}

export const container = "mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8";

export function yearLabel(year: number) {
  return `Jaar ${year}`;
}

export function ecLabel(ec: number | null) {
  return ec === null ? "Geen EC per vak" : `${ec.toLocaleString("nl-NL")} EC`;
}

/** The size of a course: its EC, or its length where the university gives no EC per course. */
export function loadLabel({ ec, weeks }: { ec: number | null; weeks: number | null }) {
  return ec === null && weeks ? `${weeks} weken` : ecLabel(ec);
}

/**
 * The free preparation for the medicine selection. While false only admins can open it or see a link to it;
 * everyone else gets "page not found". Set to true to publish it.
 */
export const selectionOpen: boolean = true;
export const selectionPath = "/selectie-geneeskunde-leiden";
