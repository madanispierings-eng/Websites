import type { Pictured } from "./kit";

export interface Spier extends Pictured {
  gebied: 1 | 2 | 3 | 4 | 5 | 6;
  part: string;
  van: string;
  naar: string;
  /** Bewegingen waaraan de spier meedoet; de eerste staat in de keten. */
  act: string[];
  /** Bewegingen waaraan hij zeker niet meedoet. */
  non: [string, string];
  zenuw: string;
  zenuwFout: [string, string];
  /** Spieren met een duidelijk ander verloop: afleiders in de keten. */
  rivalen: [string, string];
  /** De denkstap van verloop naar beweging. */
  waarom: string;
  /** Toepassing: klacht -> spier -> zenuw. De andere spieren verklaren de klacht niet en hebben een andere zenuw. */
  casus?: { klacht: string; anders: [string, string] };
}
