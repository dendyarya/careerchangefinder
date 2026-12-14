/**
 * 16 Types Personality Test (our own statements, not validated, not the MBTI). See data/tests/type-test.json.
 * Four preference pairs, 8 statements each; an "a" statement counts toward the first side (E, S, T, J), a "b"
 * statement toward the second. Sum per pair = a answers + (6 - b answers): 8-40; share of the first side =
 * (sum - 8) / 32. The letter is the side above 50% (a tie goes to the second side and is marked "borderline").
 * Careers: the features of each preferred side, weighted by how clear the preference is, squared.
 */
import tt from "@/data/tests/type-test.json";
import { scaleValue, type StyleTestCareer } from "./styleTests";

export const TYPE_TEST = tt;
export type DimId = "ei" | "sn" | "tf" | "jp";
type Side = (typeof tt.dims)[number]["a"];

export interface DimScore {
  id: DimId;
  sum: number; // 8-40
  a: number; // share toward the first side, 0-1
  side: Side; // the preferred side
  other: Side;
  pct: number; // 50-100, strength of the preferred side
  borderline: boolean;
}
export interface TypeMatch {
  slug: string;
  title: string;
  job_zone: number | null;
  median: number | null;
  fit: number;
  strong: string[]; // preferred sides (clear ones) where the career is in the top third
}

const K = 8;
const dimFromSum = (d: (typeof tt.dims)[number], sum: number): DimScore => {
  const a = (sum - K) / (4 * K);
  const first = a > 0.5;
  return {
    id: d.id as DimId,
    sum,
    a,
    side: first ? d.a : d.b,
    other: first ? d.b : d.a,
    pct: Math.round(100 * Math.max(a, 1 - a)),
    borderline: Math.abs(a - 0.5) < 0.07,
  };
};

export function typeItems() {
  return tt.items.map((i) => ({ id: i.id, text: i.text }));
}

export function scoreTypeTest(answers: Record<number, 1 | 2 | 3 | 4 | 5>): DimScore[] {
  const sums: Record<string, number> = {};
  const counts: Record<string, number> = {};
  for (const it of tt.items) {
    const v = answers[it.id];
    if (v === undefined) throw new Error(`type test: item ${it.id} not answered`);
    if (![1, 2, 3, 4, 5].includes(v)) throw new Error(`type test: bad answer ${v} for item ${it.id}`);
    sums[it.dim] = (sums[it.dim] ?? 0) + (it.key === "a" ? v : 6 - v);
    counts[it.dim] = (counts[it.dim] ?? 0) + 1;
  }
  return tt.dims.map((d) => {
    if (counts[d.id] !== K) throw new Error(`type test: ${d.id} needs ${K} answers`);
    return dimFromSum(d, sums[d.id]!);
  });
}

export const typeCode = (dims: DimScore[]) => dims.map((d) => d.side.letter).join("");

export function matchTypeTest(
  dims: DimScore[],
  careers: StyleTestCareer[],
  opts: { maxJobZone?: number; n?: number } = {},
): TypeMatch[] {
  const w = dims.map((d) => (2 * Math.abs(d.a - 0.5)) ** 2);
  const out: TypeMatch[] = [];
  for (const c of careers) {
    if (opts.maxJobZone && (c.job_zone ?? 99) > opts.maxJobZone) continue;
    let num = 0;
    let den = 0;
    const strong: string[] = [];
    dims.forEach((d, i) => {
      const v = scaleValue(d.side.features, c);
      if (v == null || w[i] === 0) return;
      num += w[i]! * v;
      den += w[i]!;
      if (!d.borderline && v >= 2 / 3) strong.push(d.side.name);
    });
    if (den === 0) continue;
    out.push({ slug: c.slug, title: c.title, job_zone: c.job_zone, median: c.median, fit: (100 * num) / den, strong });
  }
  return out
    .sort((a, b) => b.fit - a.fit || (b.median ?? 0) - (a.median ?? 0) || a.title.localeCompare(b.title))
    .slice(0, opts.n ?? 12);
}

/** Share format: two digits per pair (8-40) in data order, joined by "-". */
export const encodeType = (dims: DimScore[]) => dims.map((d) => String(d.sum).padStart(2, "0")).join("-");
export function decodeType(code: string): DimScore[] | null {
  const parts = code.split("-");
  if (parts.length !== tt.dims.length || parts.some((p) => !/^\d{2}$/.test(p))) return null;
  const v = parts.map(Number);
  if (v.some((x) => x < K || x > 5 * K)) return null;
  return tt.dims.map((d, i) => dimFromSum(d, v[i]!));
}
