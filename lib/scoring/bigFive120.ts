/**
 * IPIP-NEO-120 (Johnson, 2014; public domain, ipip.ori.org). See data/tests/big-five-ipip120.json.
 * +keyed items 1-5, -keyed 6 minus the answer. Facet = 4 items (4-20), domain = 24 items (24-120).
 * Scores are shown 0-100 within the possible range; bands are thirds, not population norms.
 */
import b5 from "@/data/tests/big-five-ipip120.json";
import type { ScaleScore } from "./workTests";

export type Answer = 1 | 2 | 3 | 4 | 5;
export type Answers = Record<number, Answer>;
export type Band = "low" | "average" | "high";

export interface Scored {
  id: string; // "N" or "N1"
  name: string;
  sum: number;
  /** 0-100 within the possible range */
  pct: number;
  band: Band;
}
export interface Result120 {
  domains: Scored[];
  facets: Scored[];
}

export const ITEMS = b5.items.map((i) => ({ id: i.id, text: i.text }));
const FACET_NAME = Object.fromEntries(b5.facets.map((f) => [f.code, f.name]));

export function band(pct: number): Band {
  return pct <= 33 ? "low" : pct <= 66 ? "average" : "high";
}
const pctOf = (sum: number, n: number) => Math.round(((sum - n) / (4 * n)) * 100);

/** Facet sums (4-20) in data order, from answers. */
export function facetSums(answers: Answers): number[] {
  const sums: Record<string, number> = {};
  const counts: Record<string, number> = {};
  for (const item of b5.items) {
    const a = answers[item.id];
    if (a === undefined) throw new Error(`IPIP-NEO-120: item ${item.id} not answered`);
    if (![1, 2, 3, 4, 5].includes(a)) throw new Error(`IPIP-NEO-120: bad answer ${a} for item ${item.id}`);
    sums[item.facet] = (sums[item.facet] ?? 0) + (item.key === "+" ? a : 6 - a);
    counts[item.facet] = (counts[item.facet] ?? 0) + 1;
  }
  return b5.facets.map((f) => {
    if (counts[f.code] !== 4) throw new Error(`IPIP-NEO-120: facet ${f.code} needs 4 answers`);
    return sums[f.code]!;
  });
}

/** Full result from the 30 facet sums (data order). */
export function fromFacetSums(sums: number[]): Result120 {
  if (sums.length !== 30 || sums.some((s) => !Number.isInteger(s) || s < 4 || s > 20))
    throw new Error("IPIP-NEO-120: need 30 facet sums from 4 to 20");
  const facets = b5.facets.map((f, i) => {
    const pct = pctOf(sums[i]!, 4);
    return { id: f.code, name: f.name, sum: sums[i]!, pct, band: band(pct) };
  });
  const domains = b5.domains.map((d) => {
    const sum = facets.filter((f) => f.id[0] === d.id).reduce((s, f) => s + f.sum, 0);
    const pct = pctOf(sum, 24);
    return { id: d.id, name: d.name, sum, pct, band: band(pct) };
  });
  return { domains, facets };
}

export const score120 = (answers: Answers) => fromFacetSums(facetSums(answers));

/** Share format: 30 two-digit facet sums joined by "-". */
export const encode120 = (r: Result120) => r.facets.map((f) => String(f.sum).padStart(2, "0")).join("-");
export function decode120(code: string): Result120 | null {
  const parts = code.split("-");
  if (parts.length !== 30 || parts.some((p) => !/^\d{2}$/.test(p))) return null;
  try {
    return fromFacetSums(parts.map(Number));
  } catch {
    return null;
  }
}

/**
 * The O*NET Work Styles implied by the facets (our own mapping, data/tests/big-five-ipip120.json), as
 * ScaleScores on the Work Style Test's 3-15 scale so the same career matching can be used.
 */
export function workStylesFrom(r: Result120): ScaleScore[] {
  const pos = Object.fromEntries(r.facets.map((f) => [f.id, (f.sum - 4) / 16]));
  return Object.entries(b5.work_style_map)
    .filter(([name]) => name !== "_note")
    .map(([name, codes]) => {
      const vals = (codes as string[]).map((c) => (c.startsWith("!") ? 1 - pos[c.slice(1)]! : pos[c]!));
      const position = vals.reduce((s, v) => s + v, 0) / vals.length;
      return { id: name, name, score: Math.round(3 + 12 * position), position };
    });
}

/** Facet names used in the work style map, for the "why" text. */
export const styleFacets = (style: string) =>
  ((b5.work_style_map as Record<string, string[] | string>)[style] as string[] | undefined)?.map(
    (c) => (c.startsWith("!") ? `low ${FACET_NAME[c.slice(1)]}` : FACET_NAME[c]!),
  ) ?? [];
