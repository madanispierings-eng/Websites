import type { TaskStep } from "@/lib/city/types";
import type { TaskView } from "../contracts";
import { MODES } from "./modes";

type Hotspot = Extract<TaskStep, { kind: "hotspot" }>;
export interface Shot { step: Hotspot; /** De stap is aan de beurt of vastgelegd; anders is het beeld alleen te bekijken, zonder markering. */ open: boolean }

export const layoutFor = (task: TaskView) => (task.modeId ? MODES[task.modeId].layout : "bord");

/** Hetzelfde beeld hoeft niet twee keer als je er straks in aanwijst. */
export const showsMain = (task: TaskView) => Boolean(task.mediaId && (task.highlight?.length || !task.steps.some((s) => s.kind === "hotspot" && s.mediaId === task.mediaId)));

/** Alle beelden staan er vanaf de eerste stap, want een vraag kan al naar het volgende beeld verwijzen. */
export function stageShots(task: TaskView, opened: (stepId: string) => boolean): Shot[] {
  if (layoutFor(task) !== "beeld") return [];
  const shown = new Set(showsMain(task) ? [task.mediaId] : []);
  return task.steps.flatMap((step) => {
    if (step.kind !== "hotspot") return [];
    const open = opened(step.id), extra = open || !shown.has(step.mediaId);
    shown.add(step.mediaId);
    return extra ? [{ step, open }] : [];
  });
}
