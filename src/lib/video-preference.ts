"use client";

import { useSyncExternalStore } from "react";

/**
 * One site-wide switch for background video. Video plays by default, except for visitors who ask for
 * reduced motion or have data saver on. The pause button overrides either default and is remembered.
 */
const key = "mm-video";
const reduced = "(prefers-reduced-motion: reduce)";
type Choice = "play" | "pause" | null;
let choice: Choice | undefined;
const listeners = new Set<() => void>();

function readChoice(): Choice {
  if (choice === undefined) {
    try { const saved = localStorage.getItem(key); choice = saved === "play" || saved === "pause" ? saved : null; }
    catch { choice = null; }
  }
  return choice;
}
function isAllowed() {
  const chosen = readChoice();
  if (chosen) return chosen === "play";
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return !saveData && !window.matchMedia(reduced).matches;
}
function subscribe(listener: () => void) {
  const media = window.matchMedia(reduced);
  listeners.add(listener);
  media.addEventListener("change", listener);
  return () => { listeners.delete(listener); media.removeEventListener("change", listener); };
}

export function useVideoAllowed() { return useSyncExternalStore(subscribe, isAllowed, () => false); }
export function toggleVideo() {
  choice = isAllowed() ? "pause" : "play";
  try { localStorage.setItem(key, choice); } catch { /* Private browsing: keep the choice for this page only. */ }
  listeners.forEach(listener => listener());
}
