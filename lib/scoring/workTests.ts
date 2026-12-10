/**
 * Work Style Test and Work Motivation Test (our own statements, not validated tests). See docs/tests.md.
 *
 * Both tests: 3 statements per scale, answers 1-5, summed to a score from 3 to 15.
 * Work Style: "-" statements count 6 minus the answer.
 */
import ws from "@/data/tests/work-style-test.json";
import wm from "@/data/tests/work-motivation-test.json";

export type Likert = 1 | 2 | 3 | 4 | 5;
export type LikertAnswers = Record<number, Likert>;

export interface ScaleScore {
  id: string;
  name: string;
  score: number; // 3-15
  /** 0-1 position within the possible range */
  position: number;
}

const ITEMS_PER_SCALE = 3;
const MIN = ITEMS_PER_SCALE;
const MAX = ITEMS_PER_SCALE * 5;

function sumScales(
  scales: { id: string; name: string }[],
  items: { id: number; scale: string; reverse: boolean }[],
  answers: LikertAnswers,
): ScaleScore[] {
  const sums: Record<string, number> = {};
  const counts: Record<string, number> = {};
  for (const item of items) {
    const a = answers[item.id];
    if (a === undefined) throw new Error(`item ${item.id} not answered`);
    if (![1, 2, 3, 4, 5].includes(a)) throw new Error(`bad answer ${a} for item ${item.id}`);
    sums[item.scale] = (sums[item.scale] ?? 0) + (item.reverse ? 6 - a : a);
    counts[item.scale] = (counts[item.scale] ?? 0) + 1;
  }
  return scales.map((s) => {
    if (counts[s.id] !== ITEMS_PER_SCALE) throw new Error(`scale ${s.id} needs ${ITEMS_PER_SCALE} answers`);
    const score = sums[s.id]!;
    return { id: s.id, name: s.name, score, position: (score - MIN) / (MAX - MIN) };
  });
}

export const WS_ITEMS = ws.items.map((i) => ({ id: i.id, scale: i.style, reverse: i.key === "-", text: i.text }));
export const WM_ITEMS = wm.items.map((i) => ({ id: i.id, scale: i.motivator, reverse: false, text: i.text }));

export const scoreWorkStyles = (a: LikertAnswers) => sumScales(ws.styles, WS_ITEMS, a);
export const scoreWorkMotivation = (a: LikertAnswers) => sumScales(wm.motivators, WM_ITEMS, a);

/** Scores sorted high to low; ties keep the data order. */
export const ranked = (scores: ScaleScore[]) => [...scores].sort((a, b) => b.score - a.score);

/** Share format: two digits per scale in data order, joined by "-". */
export const encodeScores = (scores: ScaleScore[]) => scores.map((s) => String(s.score).padStart(2, "0")).join("-");
export function decodeScores(code: string, scales: { id: string; name: string }[]): ScaleScore[] | null {
  const parts = code.split("-");
  if (parts.length !== scales.length || parts.some((p) => !/^\d{2}$/.test(p))) return null;
  const vals = parts.map(Number);
  if (vals.some((v) => v < MIN || v > MAX)) return null;
  return scales.map((s, i) => ({ id: s.id, name: s.name, score: vals[i]!, position: (vals[i]! - MIN) / (MAX - MIN) }));
}

// ---------- Work Style: career links ----------

/** Career with the (up to) five most important O*NET 31.0 Work Styles. */
export interface StyleCareer {
  slug: string;
  title: string;
  median: number | null;
  styles: string[];
}
export interface StyleMatch extends StyleCareer {
  fit: number;
  /** names of your strong styles (score 11+) this career lists */
  shared: string[];
}

export const STRONG = 11; // "Like me" on average (11/15)

/**
 * Each measured style that a career lists among its top five adds (your position - 0.5) x rarity,
 * where rarity = ln(careers / careers listing that style). Styles you score low on count against
 * the career. Careers without a positive fit are left out. Ties: higher pay, then A–Z.
 */
export function matchStyleCareers(scores: ScaleScore[], careers: StyleCareer[], n = 12): StyleMatch[] {
  const N = careers.length;
  const df: Record<string, number> = {};
  for (const c of careers) for (const s of c.styles) df[s] = (df[s] ?? 0) + 1;
  const byName = new Map(scores.map((s) => [s.name, s]));
  const out: StyleMatch[] = [];
  for (const c of careers) {
    let fit = 0;
    const shared: string[] = [];
    for (const name of c.styles) {
      const s = byName.get(name);
      if (!s) continue;
      fit += (s.position - 0.5) * Math.log(N / df[name]!);
      if (s.score >= STRONG) shared.push(name);
    }
    if (fit > 0 && shared.length > 0) out.push({ ...c, fit, shared });
  }
  return out
    .sort((a, b) => b.fit - a.fit || (b.median ?? 0) - (a.median ?? 0) || a.title.localeCompare(b.title))
    .slice(0, n);
}

// ---------- Work Motivation: career links ----------

/** Career fields used by the motivation test (from /career-test-data.json). */
export interface MotivationCareer {
  slug: string;
  title: string;
  job_zone: number | null;
  median: number | null;
  riasec: Record<string, number> | null;
  attrs: Record<string, number | null>;
}
export interface MotivationMatch {
  slug: string;
  title: string;
  job_zone: number | null;
  median: number | null;
  fit: number; // 0-100
  /** your top motivators where this career is in the top third of careers */
  strong: string[];
}

/** Percentile ranks (0-1, average rank for ties) of one value across careers; null stays null. */
export function percentiles(values: (number | null)[]): (number | null)[] {
  const idx = values.map((v, i) => [v, i] as const).filter((x): x is readonly [number, number] => x[0] != null);
  idx.sort((a, b) => a[0] - b[0]);
  const out: (number | null)[] = values.map(() => null);
  const n = idx.length;
  let i = 0;
  while (i < n) {
    let j = i;
    while (j + 1 < n && idx[j + 1]![0] === idx[i]![0]) j++;
    const rank = (i + j) / 2 + 1; // average 1-based rank
    for (let k = i; k <= j; k++) out[idx[k]![1]] = rank / n;
    i = j + 1;
  }
  return out;
}

const mean = (xs: (number | null | undefined)[]) => {
  const v = xs.filter((x): x is number => x != null);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
};

/** Each motivator's value for every career, as a percentile (0-1) across careers. */
export function motivatorValues(careers: MotivationCareer[]): Record<string, (number | null)[]> {
  const a = (k: string) => careers.map((c) => c.attrs[k] ?? null);
  const S = percentiles(careers.map((c) => c.riasec?.S ?? null));
  const A = percentiles(careers.map((c) => c.riasec?.A ?? null));
  return {
    independence: a("freedom"),
    leadership: a("lead"),
    helping: S,
    creativity: A,
    earnings: a("pay"),
    stability: careers.map((c) =>
      mean([c.attrs.regular_schedule, c.attrs.long_hours == null ? null : 1 - c.attrs.long_hours]),
    ),
    variety: a("repetition").map((v) => (v == null ? null : 1 - v)),
    people: a("contact"),
  };
}

/**
 * Fit = weighted mean of the career's percentiles, weight = (your position)^2, so the motivators that
 * matter most to you count most and the ones that do not matter barely count. A low score means
 * "does not matter", never "avoid". Missing values are skipped. Optional Job Zone limit.
 */
export function matchMotivationCareers(
  scores: ScaleScore[],
  careers: MotivationCareer[],
  opts: { maxJobZone?: number; n?: number } = {},
): MotivationMatch[] {
  const vals = motivatorValues(careers);
  const top = ranked(scores).slice(0, 3);
  const out: MotivationMatch[] = [];
  careers.forEach((c, i) => {
    if (opts.maxJobZone && (c.job_zone ?? 99) > opts.maxJobZone) return;
    let num = 0;
    let den = 0;
    for (const s of scores) {
      const v = vals[s.id]?.[i];
      if (v == null) continue;
      const w = s.position * s.position;
      num += w * v;
      den += w;
    }
    if (den === 0) return;
    const strong = top.filter((s) => s.position > 0.5 && (vals[s.id]?.[i] ?? 0) >= 2 / 3).map((s) => s.name);
    out.push({ slug: c.slug, title: c.title, job_zone: c.job_zone, median: c.median, fit: (100 * num) / den, strong });
  });
  return out
    .sort((a, b) => b.fit - a.fit || (b.median ?? 0) - (a.median ?? 0) || a.title.localeCompare(b.title))
    .slice(0, opts.n ?? 12);
}
