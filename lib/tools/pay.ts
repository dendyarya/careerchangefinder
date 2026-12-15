/**
 * Pay math for the salary tools. Pure functions, unit-tested in lib/tools/__tests__/pay.test.ts.
 * BLS converts hourly to annual pay with 2,080 hours (40 hours × 52 weeks); the calculators default to that.
 */

export interface PayBreakdown {
  hourly: number;
  daily: number;
  weekly: number;
  biweekly: number;
  semimonthly: number;
  monthly: number;
  annual: number;
}

export function convertPay(
  amount: number,
  from: "annual" | "hourly",
  hoursPerWeek = 40,
  weeksPerYear = 52,
  daysPerWeek = 5,
): PayBreakdown | null {
  if (!(amount > 0) || !(hoursPerWeek > 0) || !(weeksPerYear > 0) || !(daysPerWeek > 0)) return null;
  if (hoursPerWeek > 168 || weeksPerYear > 52 || daysPerWeek > 7) return null;
  const annual = from === "annual" ? amount : amount * hoursPerWeek * weeksPerYear;
  const weekly = annual / weeksPerYear;
  return {
    hourly: weekly / hoursPerWeek,
    daily: weekly / daysPerWeek,
    weekly,
    biweekly: weekly * 2,
    semimonthly: annual / 24,
    monthly: annual / 12,
    annual,
  };
}

export interface Percentiles {
  p10?: number | null;
  p25?: number | null;
  median?: number | null;
  p75?: number | null;
  p90?: number | null;
}

/**
 * Where a pay figure falls among BLS percentiles, by straight-line interpolation between the published
 * points. Returns {pct} between 10 and 90, or {below: 10} / {above: 90} outside the published range.
 * Missing points are skipped; fewer than two points gives null.
 */
export function payPercentile(
  pay: number,
  p: Percentiles,
): { pct: number } | { below: number } | { above: number } | null {
  const pts = (
    [
      [10, p.p10],
      [25, p.p25],
      [50, p.median],
      [75, p.p75],
      [90, p.p90],
    ] as [number, number | null | undefined][]
  ).filter((x): x is [number, number] => typeof x[1] === "number" && x[1] > 0);
  if (pts.length < 2 || !(pay > 0)) return null;
  const [first, last] = [pts[0]!, pts[pts.length - 1]!];
  if (pay < first[1]) return { below: first[0] };
  if (pay > last[1]) return { above: last[0] };
  for (let i = 1; i < pts.length; i++) {
    const [pa, va] = pts[i - 1]!;
    const [pb, vb] = pts[i]!;
    if (pay <= vb) return { pct: vb === va ? pb : pa + ((pay - va) / (vb - va)) * (pb - pa) };
  }
  return { pct: last[0] };
}

export type PayVerdict = "low" | "below" | "typical" | "above" | "high";
export function payVerdict(r: NonNullable<ReturnType<typeof payPercentile>>): PayVerdict {
  if ("below" in r) return "low";
  if ("above" in r) return "high";
  return r.pct < 25 ? "below" : r.pct <= 75 ? "typical" : "above";
}

export const usd = (n: number, cents = false) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });

/**
 * Salary needed in another state for the same standard of living, using BEA Regional Price Parities
 * (all items, U.S. = 100): salary × RPP(to) / RPP(from). Taxes are not included.
 */
export function equivalentSalary(salary: number, rppFrom: number, rppTo: number): number | null {
  if (!(salary > 0) || !(rppFrom > 0) || !(rppTo > 0)) return null;
  return (salary * rppTo) / rppFrom;
}

/** 1 -> "1st", 22 -> "22nd", 13 -> "13th". */
export function ordinal(n: number): string {
  const k = Math.round(n);
  const t = k % 100;
  const suf = t >= 11 && t <= 13 ? "th" : (({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[k % 10] ?? "th");
  return `${k}${suf}`;
}
