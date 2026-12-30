"use client";

import { useEffect, useRef, useState } from "react";

/** Seconds left until a moment that is fixed at the start, so a throttled background tab does not gain time. */
export function useTimer(seconds: number, onEnd: () => void, running = true) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    if (!running) return;
    const deadline = Date.now() + seconds * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(id); end.current(); }
    }, 250);
    return () => clearInterval(id);
  }, [seconds, running]);
  return left;
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const newSeed = () => Math.floor(Math.random() * 2 ** 32);

/** Stored on the device only; private browsing or a full disk must never break the exercise. */
export function readLocal<T>(key: string, fallback: T): T {
  try { return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback; } catch { return fallback; }
}
export function writeLocal(key: string, value: unknown) {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* not stored */ }
}
