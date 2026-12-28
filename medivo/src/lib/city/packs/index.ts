import type { ContentPack } from "../types";

/** Elk pakket is een eigen chunk; de stad laadt ze parallel na het eerste beeld. */
const loaders: Record<string, () => Promise<ContentPack>> = {
  skelet: () => import("./skelet").then((m) => m.pack),
  spieren: () => import("./spieren").then((m) => m.pack),
  brein: () => import("./brein").then((m) => m.pack),
  organen: () => import("./organen").then((m) => m.pack),
  gewricht: () => import("./gewricht").then((m) => m.pack),
  cel: () => import("./cel").then((m) => m.pack),
  fysio: () => import("./fysio").then((m) => m.pack),
  taal: () => import("./taal").then((m) => m.pack),
  stat: () => import("./stat").then((m) => m.pack),
};
export const packIds = Object.keys(loaders);
export const loadPack = (id: string) => loaders[id]();
export const loadPacks = () => Promise.all(Object.values(loaders).map((load) => load()));
