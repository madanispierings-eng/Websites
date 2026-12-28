import type { CheckResult, StepResponse, TaskStep } from "@/lib/city/types";

export type StepOf<K extends TaskStep["kind"]> = Extract<TaskStep, { kind: K }>;
export type ResponseOf<K extends TaskStep["kind"]> = Extract<StepResponse, { kind: K }>;

export interface StepProps<K extends TaskStep["kind"]> {
  step: StepOf<K>;
  value?: ResponseOf<K>;
  onChange: (value: ResponseOf<K>) => void;
  /** Vastgelegde volgorde van opties of kaarten. */
  order?: string[];
  /** Vastgezet of beoordeeld: niets kan meer veranderen. */
  disabled: boolean;
  /** Pas gevuld na de beoordeling van de hele opdracht. */
  result: CheckResult | null;
  labelledBy: string;
}
