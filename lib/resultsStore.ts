"use client";
/**
 * Test results kept in this browser for the Career Profile page (/career-profile). Nothing is sent to us.
 * Each test saves its latest result when the person finishes it on this device (not when opening a
 * shared link, which may be someone else's result).
 */
import type { RiasecScores } from "@/lib/scoring/stats";
import type { ScaleScore } from "@/lib/scoring/workTests";

const KEY = "ccf-results-v1";

export interface StoredResults {
  interests?: { scores: RiasecScores; at: string };
  workStyles?: { scores: ScaleScore[]; at: string };
  motivation?: { scores: ScaleScore[]; at: string };
  /** IPIP-NEO-120 facet sums share code */
  bigFive120?: { code: string; at: string };
}

export function loadResults(): StoredResults {
  try {
    const v = localStorage.getItem(KEY);
    return v ? (JSON.parse(v) as StoredResults) : {};
  } catch {
    return {};
  }
}

export function saveResult<K extends keyof StoredResults>(kind: K, value: Omit<NonNullable<StoredResults[K]>, "at">) {
  try {
    const all = loadResults();
    all[kind] = { ...value, at: new Date().toISOString() } as StoredResults[K];
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private mode: the profile simply will not include this result */
  }
}

export function clearResults() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
