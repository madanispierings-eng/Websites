/** Official dates of the 2027-2028 selection (universiteitleiden.nl). */
export const selectionDates: { date: string; label: string; detail: string; /** Shown instead of the date when the day itself is not fixed. */ when?: string }[] = [
  { date: "2027-01-15", label: "Aanmelden in Studielink", detail: "Uiterste datum. Aanmelden kan sinds 1 oktober." },
  { date: "2027-01-31", label: "Route en cijfers in uSis", detail: "Iedereen levert een routeverklaring in. Bij route A ook je cijfers van 5 vwo." },
  { date: "2027-02-12", label: "Ronde 1: de tests", detail: "Capaciteitentest en studievaardighedentest in het Universitair Sportcentrum Leiden." },
  { date: "2027-02-28", label: "Uitslag ronde 1", when: "Eind februari", detail: "Dit is een verwachting. De precieze dag is niet bekend." },
  { date: "2027-03-12", label: "Ronde 2: de onderwijsdag", detail: "Colleges en groepswerk in het LUMC, daarna een eindtoets in het Universitair Sportcentrum." },
  { date: "2027-04-15", label: "Je rangnummer", detail: "Met nummer 1 tot en met 320 krijg je een plaats aangeboden. Je hebt twee weken om te reageren." },
];

export const amsterdamToday = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Amsterdam" }).format(new Date());
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
export const dayLabel = (iso: string) => new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(iso));
