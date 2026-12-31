/**
 * Practising the form of the statements, not a strategy: someone is described, and the reader picks the
 * side that fits that person. So there is a right answer without saying what a candidate "should" be.
 */
export type FormItem = { person: string; statement: string; agree: boolean; why: string };
export type QuestionForm = { id: string; title: string; text: string; items: FormItem[] };

export const questionForms: QuestionForm[] = [
  { id: "gewoon", title: "Gewone stelling", text: "De stelling zegt direct wat je doet of vindt. Eens betekent: zo ben ik.",
    items: [
      { person: "Noor begint twee weken voor een toets met leren.", statement: "Ik begin op tijd met leren.", agree: true, why: "De stelling beschrijft precies wat Noor doet." },
      { person: "Daan luistert in een werkgroep vooral en zegt weinig.", statement: "In een werkgroep geef ik vaak mijn mening.", agree: false, why: "Daan houdt zijn mening meestal voor zich." },
      { person: "Yara leest na de les graag verder over het onderwerp.", statement: "Ik zoek dingen op die niet op de toets komen.", agree: true, why: "Yara leert ook buiten de toetsstof." },
    ] },
  { id: "omgekeerd", title: "Omgekeerde stelling", text: "De stelling beschrijft juist het tegendeel van de eigenschap. Wie die eigenschap heeft, is het hier dus oneens. Zulke stellingen maken zichtbaar of je consequent antwoordt.",
    items: [
      { person: "Noor begint twee weken voor een toets met leren.", statement: "Ik stel het leren uit tot de laatste dagen.", agree: false, why: "Dit is dezelfde Noor als bij de gewone stelling, maar de vraag is omgedraaid. Haar antwoord draait dus mee." },
      { person: "Sem past zich makkelijk aan als het rooster verandert.", statement: "Een ander rooster brengt mij uit mijn doen.", agree: false, why: "Sem heeft daar juist weinig last van." },
      { person: "Lina raakt snel gespannen voor een toets.", statement: "Toetsen maken mij nerveus.", agree: true, why: "De stelling klinkt negatief, maar ze past bij Lina. Eerlijk antwoorden is hier dus eens." },
    ] },
  { id: "ontkenning", title: "Stelling met niet, geen of weinig", text: "Eén klein woord draait de betekenis om. Zeg de stelling in gedachten zonder ontkenning en bedenk dan pas je antwoord.",
    items: [
      { person: "Bas vindt het prima om met onbekenden samen te werken.", statement: "Ik heb er geen moeite mee om met onbekenden samen te werken.", agree: true, why: "Geen moeite betekent: het gaat makkelijk. Dat past bij Bas." },
      { person: "Mila controleert haar werk altijd voordat ze het inlevert.", statement: "Ik neem weinig tijd om mijn werk na te kijken.", agree: false, why: "Lees je over ‘weinig’ heen, dan kies je precies het verkeerde." },
      { person: "Joris vergeet regelmatig een deadline.", statement: "Het komt niet vaak voor dat ik een deadline mis.", agree: false, why: "Bij Joris komt het wel vaak voor. Hij is het dus oneens." },
    ] },
  { id: "vaak", title: "Stelling met altijd, meestal of zelden", text: "Let op hoe vaak iets gebeurt. Bij ‘altijd’ en ‘nooit’ is één uitzondering al genoeg om te twijfelen. Voor een nuance zijn er de keuzes in het midden.",
    items: [
      { person: "Eva werkt bijna elke week volgens haar planning. Heel soms lukt het niet.", statement: "Meestal houd ik me aan mijn planning.", agree: true, why: "Meestal laat ruimte voor een uitzondering." },
      { person: "Finn vraagt bijna nooit om hulp, ook niet als hij vastloopt.", statement: "Ik vraag zelden om hulp.", agree: true, why: "Zelden betekent bijna nooit. Dat klopt voor Finn." },
      { person: "Sara levert de helft van haar opdrachten te laat in.", statement: "Ik lever zelden iets te laat in.", agree: false, why: "De helft is veel meer dan zelden." },
    ] },
  { id: "voorwaarde", title: "Stelling met een voorwaarde", text: "Woorden als ‘alleen als’, ‘ook als’ en ‘pas als’ bepalen waar de stelling over gaat. Antwoord op de hele zin, niet alleen op het eerste deel.",
    items: [
      { person: "Tim helpt medestudenten, maar niet als hij het zelf druk heeft.", statement: "Ik help medestudenten, ook als ik het druk heb.", agree: false, why: "Het eerste deel klopt voor Tim, maar de voorwaarde niet." },
      { person: "Aya werkt alleen door als er een cijfer voor is.", statement: "Ik doe alleen mijn best als het meetelt.", agree: true, why: "De stelling klinkt misschien niet mooi, maar ze beschrijft Aya wel." },
      { person: "Ruben vraagt meteen uitleg als hij iets niet begrijpt.", statement: "Ik stel pas een vraag als ik echt niet verder kom.", agree: false, why: "Ruben wacht niet zo lang. Door ‘pas als’ past de stelling niet bij hem." },
    ] },
  { id: "vergelijking", title: "Stelling met een vergelijking", text: "Er staan twee dingen in de zin. De vraag is niet of je iets leuk vindt, maar wat je voorkeur heeft.",
    items: [
      { person: "Isa werkt graag samen, maar leert nog liever alleen.", statement: "Ik leer liever alleen dan met anderen.", agree: true, why: "Isa vindt samenwerken leuk, maar kiest voor alleen." },
      { person: "Koen volgt een voorbeeld als het moet, maar verzint graag zelf iets.", statement: "Ik volg liever een voorbeeld dan dat ik zelf iets bedenk.", agree: false, why: "Koen kan het wel, maar het is niet zijn voorkeur." },
      { person: "Fatima vindt begrijpen belangrijker dan een hoog cijfer.", statement: "Een goed cijfer is voor mij belangrijker dan de stof begrijpen.", agree: false, why: "De volgorde is omgedraaid. Lees bij een vergelijking altijd beide delen." },
    ] },
];
