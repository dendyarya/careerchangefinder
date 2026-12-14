/**
 * Leadership Style, Communication Style, Conflict Style and Team Role tests (our own statements, not
 * validated). See data/tests/style-tests.json and docs/tests.md.
 * k statements per scale (1-6), answers 1-5, "-" statements count 6 minus the answer: scale score k to 5k,
 * position (score - k) / 4k.
 * Careers: each scale lists O*NET 31.0 elements; a career's value for a scale is the mean of those elements'
 * percentiles across careers ("!" = low is a fit). Fit = weighted mean of the scale values, weight =
 * (your position)^2, as in the Work Motivation Test.
 */
import st from "@/data/tests/style-tests.json";
import { ranked, type ScaleScore } from "./workTests";

export type TestId = keyof typeof st.tests;
export const TESTS = st.tests;
export type Likert = 1 | 2 | 3 | 4 | 5;

export interface StyleTestCareer {
  slug: string;
  title: string;
  job_zone: number | null;
  median: number | null;
  f: Record<string, number | null>;
}
export interface StyleTestMatch {
  slug: string;
  title: string;
  job_zone: number | null;
  median: number | null;
  fit: number; // 0-100
  /** your top styles (above the middle) where this career is in the top third of careers */
  strong: string[];
}

export function itemsOf(id: TestId) {
  return TESTS[id].items.map((i) => ({ id: i.id, scale: i.scale, reverse: i.key === "-", text: i.text }));
}

const TRAIT_STYLES: Record<string, string> = {
  extraversion: "Social Orientation, Leadership Orientation",
  agreeableness: "Cooperation, Empathy",
  conscientiousness: "Attention to Detail, Dependability",
  "emotional-stability": "Stress Tolerance, Self-Control",
  openness: "Intellectual Curiosity, Innovation",
};
/** Plain-English label of a career feature for "How careers are matched". */
export function featureLabel(f: string): string {
  const [kind, name] = f.replace("!", "").split(":") as [string, string];
  const low = f.includes("!") ? "low " : "";
  if (kind === "riasec") return `${low}O*NET interest ${name}`;
  if (kind === "skill") return `${low}O*NET skill ${name}`;
  if (TRAIT_STYLES[name]) return `${low}O*NET work styles ${TRAIT_STYLES[name]}`;
  return `${low}O*NET work context: ${name.replaceAll("_", " ")}`;
}

/** Number of statements for a scale. */
export const perScale = (id: TestId, scale: string) =>
  (TESTS[id].items as { scale: string }[]).filter((i) => i.scale === scale).length;

export function scoreStyleTest(id: TestId, answers: Record<number, Likert>): ScaleScore[] {
  const t = TESTS[id];
  const sums: Record<string, number> = {};
  const counts: Record<string, number> = {};
  for (const item of t.items) {
    const a = answers[item.id];
    if (a === undefined) throw new Error(`${id}: item ${item.id} not answered`);
    if (![1, 2, 3, 4, 5].includes(a)) throw new Error(`${id}: bad answer ${a} for item ${item.id}`);
    sums[item.scale] = (sums[item.scale] ?? 0) + (item.key === "-" ? 6 - a : a);
    counts[item.scale] = (counts[item.scale] ?? 0) + 1;
  }
  return t.scales.map((s) => {
    const k = perScale(id, s.id);
    if (counts[s.id] !== k) throw new Error(`${id}: scale ${s.id} needs ${k} answers`);
    return { id: s.id, name: s.name, score: sums[s.id]!, position: (sums[s.id]! - k) / (4 * k) };
  });
}

/** A career's value (0-1) for one scale, or null when it has no data for any element. */
export function scaleValue(features: string[], c: StyleTestCareer): number | null {
  const vals = features
    .map((f) => {
      const inv = f.includes("!");
      const v = c.f[f.replace("!", "")];
      return v == null ? null : inv ? 1 - v : v;
    })
    .filter((v): v is number => v != null);
  return vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : null;
}

export function matchStyleTest(
  id: TestId,
  scores: ScaleScore[],
  careers: StyleTestCareer[],
  opts: { maxJobZone?: number; n?: number } = {},
): StyleTestMatch[] {
  const scales = new Map(TESTS[id].scales.map((s) => [s.id, s.features]));
  const top = ranked(scores)
    .slice(0, 2)
    .filter((s) => s.position > 0.5);
  const out: StyleTestMatch[] = [];
  for (const c of careers) {
    if (opts.maxJobZone && (c.job_zone ?? 99) > opts.maxJobZone) continue;
    let num = 0;
    let den = 0;
    for (const s of scores) {
      const v = scaleValue(scales.get(s.id) ?? [], c);
      if (v == null) continue;
      const w = s.position * s.position;
      num += w * v;
      den += w;
    }
    if (den === 0) continue;
    const strong = top.filter((s) => (scaleValue(scales.get(s.id) ?? [], c) ?? 0) >= 2 / 3).map((s) => s.name);
    out.push({ slug: c.slug, title: c.title, job_zone: c.job_zone, median: c.median, fit: (100 * num) / den, strong });
  }
  return out
    .sort((a, b) => b.fit - a.fit || (b.median ?? 0) - (a.median ?? 0) || a.title.localeCompare(b.title))
    .slice(0, opts.n ?? 12);
}

/** Share format: two digits per scale in data order, joined by "-". */
export const encodeStyle = (scores: ScaleScore[]) => scores.map((s) => String(s.score).padStart(2, "0")).join("-");
export function decodeStyle(id: TestId, code: string): ScaleScore[] | null {
  const scales = TESTS[id].scales;
  const parts = code.split("-");
  if (parts.length !== scales.length || parts.some((p) => !/^\d{2}$/.test(p))) return null;
  const v = parts.map(Number);
  const ks = scales.map((s) => perScale(id, s.id));
  if (v.some((x, i) => x < ks[i]! || x > 5 * ks[i]!)) return null;
  return scales.map((s, i) => ({ id: s.id, name: s.name, score: v[i]!, position: (v[i]! - ks[i]!) / (4 * ks[i]!) }));
}
