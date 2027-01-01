/**
 * Search-engine copy per course: the short code students search on, a factual "about the exam" text and
 * frequently asked questions. Shown at the bottom of the public course page (and as FAQPage data), so a
 * course page answers the searches it should be found on ("MOD1 oefententamen", "oude tentamenvragen").
 * Only facts that hold for the whole year: no dates, no counts that change with new content.
 */

export type CourseSeo = {
  /** Short code students use, e.g. "MOD1". */
  code?: string;
  /** Paragraphs of the "Over het tentamen" block. */
  about?: string[];
  faq?: { q: string; a: string }[];
};

const courseSeo: Record<string, CourseSeo> = {
  // Rotterdam: students call a block by its number.
  "groei-en-ontwikkeling-1": { code: "Blok 2" },
  "groei-en-ontwikkeling-2": { code: "Blok 3" },
  "afweer-en-aanpak-van-infecties": { code: "Blok 4" },
  "bedreigingen-van-binnenuit-en-buitenaf": { code: "Blok 5" },
  "homeostase-1": { code: "Blok 6" },
  "regulatie": { code: "Blok 7" },
  "voortplanting-en-gynaecologie": { code: "Blok 8" },
  "homeostase-2": { code: "Blok 9" },
  "voedselopname-en-verwerking": { code: "Blok 10" },
  "houding-en-beweging": { code: "Blok 11" },
  "hersenen-en-zintuigen": { code: "Blok 12" },
  "veroudering-en-laatste-levensfase": { code: "Blok 13" },
  // UvA
  "ontwikkeling-voortplanting-en-veroudering-1": { code: "OVV1" },
  "ontwikkeling-voortplanting-en-veroudering-2": { code: "OVV2" },
  "ontwikkeling-voortplanting-en-veroudering-3": { code: "OVV3" },
  "waarnemen-denken-doen-1": { code: "WDD1" },
  "waarnemen-denken-doen-2": { code: "WDD2" },
  "waarnemen-denken-doen-3": { code: "WDD3" },
  "circulatie-en-milieu-interieur-1": { code: "CMI1" },
  "circulatie-en-milieu-interieur-2": { code: "CMI2" },
  "circulatie-en-milieu-interieur-3": { code: "CMI3" },
  "regulatie-en-afweer-1": { code: "RA1" },
  "regulatie-en-afweer-2": { code: "RA2" },
  "regulatie-en-afweer-3": { code: "RA3" },
  "regulatie-en-afweer-4": { code: "RA4" },
  // Groningen
  "ontwikkeling-en-energiemetabolisme": { code: "OWE 1.1" },
  "endocriene-regulatie-bloed-en-nieuwvorming": { code: "OWE 1.2" },
  "infectie-en-afweer": { code: "OWE 1.3" },
  "ischemie": { code: "OWE 1.4" },
  "letsel-abcde": { code: "OWE 1.5" },
  "veroudering-kwetsbaarheid-en-ziekte": { code: "OWE 1.6" },
  "systeemziekten": { code: "OWE 2.1" },
  "benauwd-en-moe": { code: "OWE 2.2" },
  "tractus-digestivus-en-nieuwvormingen": { code: "OWE 2.3" },
  "hormonen-en-voortplanting": { code: "OWE 2.4" },
  "vrouw-en-kind": { code: "OWE 2.5" },
  "groei-en-ontwikkeling": { code: "OWE 2.6" },
  "waarnemen-en-reageren": { code: "OWE 3.1" },
  "hersenen-en-cognitie": { code: "OWE 3.2" },
  "psychiatrische-gezondheid-en-ziekte": { code: "OWE 3.3" },
  "acute-geneeskunde-1": { code: "OWE 3.4" },
  "acute-geneeskunde-2": { code: "OWE 3.5" },
  // Utrecht
  "basis-van-gezondheid-en-ziekte": { code: "BvGZ" },
  "circulatie-en-respiratie": { code: "C&R" },
  "zenuwstelsel-en-psyche": { code: "Z&P" },
  "metabolisme-en-spijsvertering": { code: "M&S" },
  "urogenitaal-en-hormonaal-systeem": { code: "U&H" },
  "bewegen-en-waarnemen": { code: "B&W" },
  "levensloop": { code: "LEVL" },
  "klinische-uitdagingen-en-complexe-zorg": { code: "KUCZ" },
  "hematologie-en-oncologie": { code: "H&O" },
  // Leiden
  "van-cel-tot-molecuul": { code: "CtM" },
  "van-mens-tot-cel": { code: "MtC" },
  "van-basis-tot-homeostase": {
    code: "BtH",
    about: [
      "Van Basis tot Homeostase (BtH) is een vak uit het eerste jaar van de bachelor Geneeskunde aan de Universiteit Leiden. Het behandelt de fysiologische regelsystemen en de functie van hart, vaten, longen en nieren: elektrofysiologie en het ECG, hemodynamica en cardiovasculaire regulatie, longmechanica, gaswisseling en ademregulatie, nierfunctie en klaring, volumeregulatie, het zuur-base-evenwicht en hypertensie.",
      "Op MijnMedivo bereid je je voor op het BtH-tentamen met drie complete oefententamens van 80 vragen. Ze zijn gebaseerd op oude tentamenvragen en hebben dezelfde vraagtypen als het echte tentamen: meerkeuze-, matching- en sorteervragen. Na afloop zie je je cijfer en bij elke vraag de uitleg.",
      "Daarnaast lees je de volledige samenvatting, die de weken van het blok volgt: alle hoorcolleges, werkgroepen en e-colleges, met de figuren uit het lesmateriaal. Na elk oefententamen zie je per onderwerp hoe goed je de stof beheerst, zodat je weet wat je nog moet herhalen.",
    ],
    faq: [
      {
        q: "Zijn de BtH-oefenvragen gebaseerd op oude tentamenvragen?",
        a: "Ja. De oefententamens zijn opgebouwd uit vragen op basis van oude tentamenvragen van Van Basis tot Homeostase, met dezelfde onderwerpen en vraagtypen als het echte tentamen.",
      },
      {
        q: "Hoe ziet het tentamen Van Basis tot Homeostase eruit?",
        a: "Het tentamen bestaat uit 80 vragen: meerkeuzevragen, matchingvragen en sorteervragen, elk 1 punt. De oefententamens op MijnMedivo hebben dezelfde opbouw.",
      },
      {
        q: "Welke onderwerpen komen in BtH aan bod?",
        a: "Fysiologische regelsystemen, elektrofysiologie en het ECG, het hart en de vaten, de ademhaling en gaswisseling, de nieren, volumeregulatie, het zuur-base-evenwicht, hypertensie en de interactie tussen hart, longen en nieren.",
      },
      {
        q: "Kan ik ook het ECG en de zuur-base-vragen oefenen?",
        a: "Ja. Het systematisch beoordelen van een ECG en het interpreteren van zuur-base-waarden komen uitgebreid aan bod in de samenvatting en in de oefententamens.",
      },
    ],
  },
  "sturing-en-stofwisseling": { code: "S&S" },
  "hersenen-en-aansturing": { code: "H&A" },
  "vraagstukken-voortplanting-en-vroege-levensfasen": {
    code: "VVV",
    about: [
      "Vraagstukken Voortplanting en Vroege Levensfasen (VVV) is een vak uit het derde jaar van de bachelor Geneeskunde aan de Universiteit Leiden. Het volgt de levensloop van zwanger worden, zwangerschap en bevalling via de pasgeborene en zuigeling naar het jonge kind, het schoolkind en de adolescent.",
      "Op MijnMedivo bereid je je voor op het VVV-tentamen met drie complete oefententamens. Ze zijn gebaseerd op oude tentamenvragen en hebben dezelfde opbouw als het echte tentamen: meerkeuze- en extended-matchingvragen, very short answer questions (VSAQ), open vragen en een 6-step-behandelplan. Na afloop zie je je cijfer en bij elke vraag de uitleg of het antwoordmodel.",
      "Daarnaast oefen je per thema en zie je per onderwerp hoe goed je de stof beheerst. De samenvatting volgt de thema's van het blok, de leerdoelen zijn uitgewerkt met video's, en je vindt een overzicht van de ziektebeelden en de kernmedicatie die je moet kennen.",
    ],
    faq: [
      {
        q: "Zijn de VVV-oefenvragen gebaseerd op oude tentamenvragen?",
        a: "Ja. De oefententamens zijn opgebouwd uit vragen op basis van oude VVV-tentamenvragen, met dezelfde onderdelen en vraagtypen als het echte tentamen.",
      },
      {
        q: "Hoe ziet het VVV-tentamen eruit?",
        a: "Het tentamen bestaat uit vier delen: deel A met meerkeuze- en extended-matchingvragen, deel B met very short answer questions, deel C met open vragen en deel D met een 6-step-behandelplan. De oefententamens op MijnMedivo hebben dezelfde opbouw.",
      },
      {
        q: "Hoe oefen ik de open vragen en het 6-step-behandelplan?",
        a: "Bij de open vragen en het 6-step-behandelplan krijg je na afloop een uitgewerkt antwoordmodel, zodat je ziet welke onderdelen en argumenten punten opleveren.",
      },
      {
        q: "Welke medicatie moet ik kennen voor VVV?",
        a: "Op MijnMedivo staat de kernmedicatielijst van het vak, met per middel wat je ervan moet weten, en een overzicht van de ziektebeelden per thema.",
      },
    ],
  },

  "mechanisms-of-disease-1": {
    code: "MOD1",
    about: [
      "Mechanisms of Disease 1 (MOD1) is een vak uit het tweede jaar van de bachelor Geneeskunde aan de Universiteit Leiden. Het behandelt immunologie, ontsteking en herstel, micro-organismen als oorzaak van ziekte, infectieziekten, planetary health en epidemiologie, overgevoeligheid en auto-immuniteit, en transplantatie.",
      "Op MijnMedivo bereid je je voor op het MOD1-tentamen en de herkansing met drie complete oefententamens. Ze zijn gebaseerd op oude tentamenvragen en volgen de toetsmatrijs: 60 meerkeuzevragen, 9 extended-matchingcasussen, 3 puzzelvragen (CIP) en 4 sleepvragen. Na afloop zie je je cijfer en bij elke vraag de uitleg.",
      "Daarnaast oefen je per onderwerp met vragen die bij de colleges horen, en zie je per onderwerp hoe goed je de stof beheerst. De samenvatting volgt de indeling van de colleges, alle leerdoelen zijn uitgewerkt met video's, en alle Essential Microorganisms staan erin met afbeeldingen en een oefenmodus.",
    ],
    faq: [
      {
        q: "Zijn de MOD1-oefenvragen gebaseerd op oude tentamenvragen?",
        a: "Ja. De oefententamens zijn opgebouwd uit vragen op basis van oude MOD1-tentamenvragen en volgen de toetsmatrijs, met dezelfde onderwerpen, vraagtypen en verdeling als het echte tentamen.",
      },
      {
        q: "Hoe ziet het MOD1-tentamen eruit?",
        a: "Het tentamen bestaat uit 60 meerkeuzevragen, 9 extended-matchingcasussen, 3 puzzelvragen (CIP) en 4 sleepvragen. Vragen over microscopische preparaten van micro-organismen komen regelmatig terug. De oefententamens op MijnMedivo hebben dezelfde opbouw.",
      },
      {
        q: "Kan ik MijnMedivo gebruiken voor de herkansing van MOD1?",
        a: "Ja. Na aankoop heb je direct toegang tot alle oefententamens, oefenvragen, de samenvatting, leerdoelen en flashcards van MOD1, ook in de periode voor de herkansing.",
      },
      {
        q: "Kan ik MOD1 eerst gratis proberen?",
        a: "Ja. Met het gratis kijkje bekijk je één compleet college: de samenvatting, een uitgewerkt leerdoel met video, de oefenvragen en de flashcards. Voor de oefenvragen en flashcards maak je een gratis account aan.",
      },
      {
        q: "Wat zijn de Essential Microorganisms?",
        a: "Dat is de lijst micro-organismen die je voor MOD1 moet kennen. Op MijnMedivo staat elk micro-organisme met kenmerken en afbeeldingen, en oefen je het herkennen in een aparte oefenmodus.",
      },
    ],
  },

  "mechanisms-of-disease-2": {
    code: "MOD2",
    about: [
      "Mechanisms of Disease 2 (MOD2) is een vak uit het tweede jaar van de bachelor Geneeskunde aan de Universiteit Leiden. Het behandelt kankerbiologie en erfelijkheid, kankerdiagnostiek, systemische therapie en radiotherapie, hematologische aandoeningen zoals anemie en hematologische maligniteiten, en hemostase, trombose en atherosclerose.",
      "Op MijnMedivo bereid je je voor op het MOD2-tentamen en de herkansing met drie complete oefententamens. Ze zijn gebaseerd op oude tentamenvragen en volgen de toetsmatrijs: 59 meerkeuzevragen met één goed antwoord, 4 meerkeuzevragen met meerdere goede antwoorden en 2 open vragen. Na afloop zie je je cijfer en bij elke vraag de uitleg.",
      "Daarnaast oefen je per onderwerp met vragen die bij de hoorcolleges horen, en zie je per onderwerp hoe goed je de stof beheerst. De samenvatting volgt de hoorcolleges, alle leerdoelen zijn uitgewerkt met video's, en met flashcards herhaal je de stof die je moet kennen.",
    ],
    faq: [
      {
        q: "Zijn de MOD2-oefenvragen gebaseerd op oude tentamenvragen?",
        a: "Ja. De oefententamens zijn opgebouwd uit vragen op basis van oude MOD2-tentamenvragen en volgen de toetsmatrijs, met dezelfde onderwerpen, vraagtypen en verdeling als het echte tentamen.",
      },
      {
        q: "Hoe ziet het MOD2-tentamen eruit?",
        a: "Het tentamen bestaat uit 59 meerkeuzevragen met één goed antwoord, 4 meerkeuzevragen met meerdere goede antwoorden en 2 open vragen. De oefententamens op MijnMedivo hebben dezelfde opbouw.",
      },
      {
        q: "Kan ik MijnMedivo gebruiken voor de herkansing van MOD2?",
        a: "Ja. Na aankoop heb je direct toegang tot alle oefententamens, oefenvragen, de samenvatting, leerdoelen en flashcards van MOD2, ook in de periode voor de herkansing.",
      },
      {
        q: "Kan ik MOD2 eerst gratis proberen?",
        a: "Ja. Met het gratis kijkje bekijk je één compleet hoorcollege: de samenvatting, een uitgewerkt leerdoel met video, de oefenvragen en de flashcards. Voor de oefenvragen en flashcards maak je een gratis account aan.",
      },
    ],
  },

  "vraagstukken-buik": {
    about: [
      "Vraagstukken Buik is een vak uit het tweede jaar van de bachelor Geneeskunde aan de Universiteit Leiden. Het vak is opgebouwd rond klachten: acute buikpijn, maagklachten, chronische buikpijn en defecatiestoornissen, icterus, urogenitale klachten en bloedverlies, met daarnaast anatomie, het 6STEP-behandelplan en ethiek.",
      "Op MijnMedivo bereid je je voor op het tentamen Vraagstukken Buik met drie complete oefententamens. Ze zijn gebaseerd op oude tentamenvragen en volgen de opbouw van het tentamen: meerkeuzevragen, een koppelvraag en extended-matchingvragen histologie, open vragen, een 6STEP-behandelplan en een ethiekvraag. Na afloop zie je je cijfer en bij elke vraag de uitleg.",
      "Daarnaast oefen je per onderwerp en zie je per onderwerp hoe goed je de stof beheerst. De samenvatting volgt de thema's van het blok, de leerdoelen zijn uitgewerkt met video's, en in de anatomiemodus oefen je alle structuren die je moet kennen, per practicum en inclusief de bekkenplastinaten.",
    ],
    faq: [
      {
        q: "Zijn de oefenvragen van Vraagstukken Buik gebaseerd op oude tentamenvragen?",
        a: "Ja. De oefententamens zijn opgebouwd uit vragen op basis van oude tentamenvragen van Vraagstukken Buik, met dezelfde onderdelen en vraagtypen als het echte tentamen.",
      },
      {
        q: "Hoe ziet het tentamen Vraagstukken Buik eruit?",
        a: "Het tentamen bestaat uit vier delen: deel A met meerkeuzevragen, een koppelvraag en extended-matchingvragen histologie, deel B met open vragen, deel C met een 6STEP-behandelplan en deel D met een ethiekvraag. De oefententamens op MijnMedivo hebben dezelfde opbouw.",
      },
      {
        q: "Welke anatomie moet ik kennen voor Vraagstukken Buik?",
        a: "Alle structuren uit de anatomiepractica van het blok, inclusief het practicum bekkenplastinaten. In de anatomiemodus van MijnMedivo staan ze per practicum op de platen, en oefen je ze tot je ze beheerst.",
      },
      {
        q: "Hoe oefen ik het 6STEP-behandelplan?",
        a: "Elk oefententamen bevat een 6STEP-casus met een uitgewerkt antwoordmodel, zodat je ziet welke stappen en argumenten bij het tentamen punten opleveren.",
      },
    ],
  },
};

export function getCourseSeo(slug: string): CourseSeo {
  return courseSeo[slug] ?? {};
}

/** "Mechanisms of Disease 1 (MOD1)", or just the title when the course has no common short code. */
export function courseLabel(title: string, slug: string) {
  const code = courseSeo[slug]?.code;
  return code ? `${title} (${code})` : title;
}
