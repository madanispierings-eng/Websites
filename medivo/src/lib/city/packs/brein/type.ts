import type { Direction, Pictured } from "../spieren/kit";

export interface Structuur extends Pictured {
  gebied: 1 | 2 | 3 | 4 | 5 | 6;
  part: string;
  /** Ligging of verbinding die alleen bij deze structuur past. */
  band: string;
  /** Functie of betekenis. */
  functie: string;
  /** Structuren met een duidelijk andere ligging en functie: afleiders in de keten. */
  rivalen: [string, string];
  /** De denkstap. */
  waarom: string;
  uitval: { situatie: string; gevolgen: [string, Direction][]; waarom: string };
}
