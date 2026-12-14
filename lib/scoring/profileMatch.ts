/**
 * Career Profile (/career-profile): one career ranking from whichever tests the person has taken.
 *
 * Each available part gives every career a raw fit, which is turned into a percentile across careers
 * (0-1), so parts on different scales count equally:
 *  - interests: Pearson correlation of RIASEC scores with the career's O*NET interest profile (as in the
 *    Free Career Test), negatives counted as 0;
 *  - work styles: the Work Style Test formula (your position - 0.5) x rarity over the career's top five
 *    O*NET Work Styles;
 *  - motivation: the Work Motivation Test weighted mean of the career's percentiles.
 * Overall = mean of the available percentiles x 100. Optional Job Zone limit. Ties: higher pay, A-Z.
 */
import { interestFit } from "./interestProfiler";
import type { RiasecScores } from "./stats";
import { motivatorValues, percentiles, ranked, STRONG, type MotivationCareer, type ScaleScore } from "./workTests";

export interface ProfileCareer extends MotivationCareer {
  styles: string[];
}
export interface ProfileInput {
  interests?: RiasecScores;
  workStyles?: ScaleScore[];
  motivation?: ScaleScore[];
}
export type Part = "interests" | "workStyles" | "motivation";
export interface ProfileMatch {
  slug: string;
  title: string;
  job_zone: number | null;
  median: number | null;
  overall: number; // 0-100
  parts: Partial<Record<Part, number>>; // 0-100 percentile per part
  sharedStyles: string[];
  strongMotivators: string[];
}

function styleFits(scores: ScaleScore[], careers: ProfileCareer[]): (number | null)[] {
  const N = careers.filter((c) => c.styles.length > 0).length;
  const df: Record<string, number> = {};
  for (const c of careers) for (const s of c.styles) df[s] = (df[s] ?? 0) + 1;
  const byName = new Map(scores.map((s) => [s.name, s]));
  return careers.map((c) => {
    if (c.styles.length === 0) return null;
    let fit = 0;
    for (const name of c.styles) {
      const s = byName.get(name);
      if (s) fit += (s.position - 0.5) * Math.log(N / df[name]!);
    }
    return fit;
  });
}

function motivationFits(scores: ScaleScore[], careers: ProfileCareer[]): (number | null)[] {
  const vals = motivatorValues(careers);
  return careers.map((_, i) => {
    let num = 0;
    let den = 0;
    for (const s of scores) {
      const v = vals[s.id]?.[i];
      if (v == null) continue;
      const w = s.position * s.position;
      num += w * v;
      den += w;
    }
    return den === 0 ? null : num / den;
  });
}

/** True when every score is the same, so the part cannot tell careers apart. */
export function isFlat(input: ProfileInput, p: Part): boolean {
  const v = input[p];
  if (!v) return false;
  const nums = Array.isArray(v) ? v.map((s) => s.score) : Object.values(v);
  return nums.every((x) => x === nums[0]);
}

/** Parts the person has taken whose scores vary (a flat part is left out of the ranking). */
export function partsTaken(input: ProfileInput): Part[] {
  return (["interests", "workStyles", "motivation"] as Part[]).filter((p) => input[p] !== undefined && !isFlat(input, p));
}

export function matchProfile(
  input: ProfileInput,
  careers: ProfileCareer[],
  opts: { maxJobZone?: number; n?: number } = {},
): ProfileMatch[] {
  const parts = partsTaken(input);
  if (parts.length === 0) return [];
  const pct: Partial<Record<Part, (number | null)[]>> = {};
  if (parts.includes("interests") && input.interests) {
    const s = input.interests;
    pct.interests = percentiles(careers.map((c) => (c.riasec ? interestFit(s, c.riasec) : null)));
  }
  if (parts.includes("workStyles") && input.workStyles) pct.workStyles = percentiles(styleFits(input.workStyles, careers));
  if (parts.includes("motivation") && input.motivation) pct.motivation = percentiles(motivationFits(input.motivation, careers));

  const strongStyles = new Set((input.workStyles ?? []).filter((s) => s.score >= STRONG).map((s) => s.name));
  const topMot = input.motivation ? ranked(input.motivation).slice(0, 3).filter((s) => s.position > 0.5) : [];
  const motVals = input.motivation ? motivatorValues(careers) : {};

  const out: ProfileMatch[] = [];
  careers.forEach((c, i) => {
    if (opts.maxJobZone && (c.job_zone ?? 99) > opts.maxJobZone) return;
    const got: Partial<Record<Part, number>> = {};
    for (const p of parts) {
      const v = pct[p]![i];
      if (v != null) got[p] = Math.round(v * 100);
    }
    // every part the person took must have data for this career
    if (Object.keys(got).length !== parts.length) return;
    const overall = Object.values(got).reduce((s, v) => s + v, 0) / parts.length;
    out.push({
      slug: c.slug,
      title: c.title,
      job_zone: c.job_zone,
      median: c.median,
      overall: Math.round(overall),
      parts: got,
      sharedStyles: c.styles.filter((s) => strongStyles.has(s)),
      strongMotivators: topMot.filter((m) => (motVals[m.id]?.[i] ?? 0) >= 2 / 3).map((m) => m.name),
    });
  });
  return out
    .sort((a, b) => b.overall - a.overall || (b.median ?? 0) - (a.median ?? 0) || a.title.localeCompare(b.title))
    .slice(0, opts.n ?? 20);
}
