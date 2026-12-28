import { newSave } from "./save";
import type { ContentMode, Result, Save } from "./types";

/**
 * Lokale gastmodus in IndexedDB. Elke wijziging leest, berekent en schrijft binnen één readwrite-transactie;
 * de browser zet die achter elkaar, ook tussen tabbladen. Zo kan niets dubbel worden uitbetaald.
 */
const DB = "mijnmedivo-stad";
const STORE = "saves";
/** Testinhoud heeft een eigen save, en elk testscenario ook. */
export const saveKey = (mode: ContentMode, scenario?: string) => (scenario ? `${mode}:scenario:${scenario}` : mode);

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadSave(key: string): Promise<Save | null> {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const req = db.transaction(STORE).objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as Save | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } finally { db.close(); }
}

/** Past `change` toe op de nieuwste opgeslagen stand. Bij een fout wordt niets geschreven. */
export async function commit(key: string, create: () => Save, change: (save: Save) => Result, now: string): Promise<Result> {
  const db = await open();
  try {
    return await new Promise<Result>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      let result: Result = { ok: false, error: "Er is niets opgeslagen." };
      const get = store.get(key);
      get.onsuccess = () => {
        const current = (get.result as Save | undefined) ?? create();
        try {
          const outcome = change(current);
          if (!outcome.ok) { result = outcome; if (!get.result) store.put(current, key); return; }
          const next = outcome.value === current ? current : { ...outcome.value, revision: current.revision + 1, updatedAt: now };
          if (next !== current || !get.result) store.put(next, key);
          result = { ok: true, value: next };
        } catch (error) {
          result = { ok: false, error: error instanceof Error ? error.message : "Onbekende fout" };
        }
      };
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

export const freshSave = (mode: ContentMode, now: string) => newSave(mode, crypto.randomUUID(), now);
