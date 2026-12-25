"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * Browser-side persistence for guest-friendly features: 찜 (favorites),
 * 시청기록 (watch history), 자동 잠금 해제 and the caption toggle.
 * Everything is namespaced under `df:` on localStorage so it never collides
 * with shipfast-ai (same domain? no — different deployment).
 */

export type HistoryItem = {
  slug: string;
  ep: number;
  /** epoch ms of the last watch */
  at: number;
  /** seconds watched in the episode */
  progress: number;
};

const HISTORY_KEY = "df:history";
const FAVORITES_KEY = "df:favorites";
const AUTO_UNLOCK_KEY = "df:auto-unlock";
const SUBS_KEY = "df:subs";
const EVENT = "df:store-change";

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

function emit() {
  if (hasWindow()) window.dispatchEvent(new Event(EVENT));
}

export function subscribeStore(cb: () => void): () => void {
  if (!hasWindow()) return () => undefined;
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function readJson<T>(key: string, fallback: T): T {
  if (!hasWindow()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full / privacy mode — ignore
  }
  emit();
}

/* ---------------------------------- history --------------------------------- */

export function readHistory(): HistoryItem[] {
  const items = readJson<HistoryItem[]>(HISTORY_KEY, []);
  return Array.isArray(items) ? items.filter((i) => i && typeof i.slug === "string") : [];
}

export function recordHistory(slug: string, ep: number, progress: number) {
  if (!hasWindow()) return;
  const items = readHistory().filter((i) => !(i.slug === slug && i.ep === ep));
  items.unshift({ slug, ep, at: Date.now(), progress: Math.max(0, Math.round(progress)) });
  writeJson(HISTORY_KEY, items.slice(0, 30));
}

export function clearHistory() {
  writeJson(HISTORY_KEY, []);
}

/* -------------------------------- favorites --------------------------------- */

export function readFavorites(): string[] {
  const items = readJson<string[]>(FAVORITES_KEY, []);
  return Array.isArray(items) ? items.filter((s) => typeof s === "string") : [];
}

export function isFavorite(slug: string): boolean {
  return readFavorites().includes(slug);
}

/** Toggle a series in 찜 and return the new state. */
export function toggleFavorite(slug: string): boolean {
  const current = readFavorites();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [slug, ...current];
  writeJson(FAVORITES_KEY, next);
  return next.includes(slug);
}

/* ------------------------------- preferences -------------------------------- */

export function readAutoUnlock(): boolean {
  if (!hasWindow()) return true;
  return window.localStorage.getItem(AUTO_UNLOCK_KEY) !== "0";
}

export function writeAutoUnlock(value: boolean) {
  if (!hasWindow()) return;
  window.localStorage.setItem(AUTO_UNLOCK_KEY, value ? "1" : "0");
  emit();
}

export function readSubsOn(): boolean {
  if (!hasWindow()) return true;
  return window.localStorage.getItem(SUBS_KEY) !== "0";
}

export function writeSubsOn(value: boolean) {
  if (!hasWindow()) return;
  window.localStorage.setItem(SUBS_KEY, value ? "1" : "0");
  emit();
}

/* ----------------------------- React hooks --------------------------------- */

function readRaw(key: string, fallback: string): string {
  if (!hasWindow()) return fallback;
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

/** localStorage-backed boolean ("1"/"0") that stays in sync across components. */
export function useStoredFlag(flag: "subs" | "autoUnlock"): boolean {
  const storageKey = flag === "subs" ? SUBS_KEY : AUTO_UNLOCK_KEY;
  const snapshot = useSyncExternalStore(
    subscribeStore,
    () => readRaw(storageKey, "1"),
    () => "1",
  );
  return snapshot !== "0";
}

/** 찜한 작품 slugs — reactive across components. */
export function useFavorites(): string[] {
  const raw = useSyncExternalStore(
    subscribeStore,
    () => readRaw(FAVORITES_KEY, "[]"),
    () => "[]",
  );
  return useMemo(() => {
    try {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
    } catch {
      return [];
    }
  }, [raw]);
}

/** Watch history — reactive across components. */
export function useHistory(): HistoryItem[] {
  const raw = useSyncExternalStore(
    subscribeStore,
    () => readRaw(HISTORY_KEY, "[]"),
    () => "[]",
  );
  return useMemo(() => {
    try {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed)
        ? (parsed as HistoryItem[]).filter((i) => i && typeof i.slug === "string")
        : [];
    } catch {
      return [];
    }
  }, [raw]);
}
