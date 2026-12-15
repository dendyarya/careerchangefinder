/**
 * Math for the raise, overtime, job offer and career change calculators. Pure functions, unit-tested in
 * lib/tools/__tests__/money.test.ts. All amounts are gross (before taxes).
 */

const ok = (...xs: number[]) => xs.every((x) => Number.isFinite(x) && x >= 0);

/** Percent change from a to b. */
export const pctChange = (a: number, b: number) => (a > 0 && Number.isFinite(b) ? ((b - a) / a) * 100 : null);

export function raise(pay: number, mode: "pct" | "amount", value: number) {
  if (!(pay > 0) || !Number.isFinite(value) || value < -100 * (mode === "pct" ? 1 : pay / 100)) return null;
  const next = mode === "pct" ? pay * (1 + value / 100) : pay + value;
  if (!(next >= 0)) return null;
  return { newPay: next, diff: next - pay, pct: ((next - pay) / pay) * 100 };
}

/** Raise after inflation: (1 + raise) / (1 + inflation) - 1, in percent. */
export const realRaise = (raisePct: number, inflationPct: number) =>
  ((1 + raisePct / 100) / (1 + inflationPct / 100) - 1) * 100;

/** Weekly overtime: hours over 40 at `otMult` (FLSA: at least 1.5), optional double-time hours. */
export function overtime(rate: number, regularHours: number, otHours: number, otMult = 1.5, dtHours = 0, dtMult = 2) {
  if (!(rate > 0) || !ok(regularHours, otHours, dtHours) || !(otMult >= 1) || !(dtMult >= 1)) return null;
  if (regularHours + otHours + dtHours > 168) return null;
  const regularPay = rate * regularHours;
  const otRate = rate * otMult;
  const otPay = otRate * otHours;
  const dtPay = rate * dtMult * dtHours;
  const total = regularPay + otPay + dtPay;
  return {
    regularPay,
    otRate,
    otPay,
    dtRate: rate * dtMult,
    dtPay,
    total,
    hours: regularHours + otHours + dtHours,
    avgRate: total / (regularHours + otHours + dtHours || 1),
  };
}

export interface Offer {
  salary: number;
  bonus: number; // yearly bonus, $
  signing: number; // one-time, counted in year 1 only
  matchPct: number; // employer 401(k) match, % of salary (assumes you contribute enough to get it)
  premiumMonthly: number; // what you pay for health insurance per month
  ptoDays: number;
  hoursWeek: number;
  commuteMinutes: number; // one way
  officeDays: number; // days a week you commute
  commuteCostMonthly: number;
}

/** Yearly value of a job offer and an effective hourly rate that counts commute time. */
export function offerValue(o: Offer) {
  if (
    !(o.salary > 0) ||
    !ok(
      o.bonus,
      o.signing,
      o.matchPct,
      o.premiumMonthly,
      o.ptoDays,
      o.commuteMinutes,
      o.officeDays,
      o.commuteCostMonthly,
    )
  )
    return null;
  if (!(o.hoursWeek > 0) || o.hoursWeek > 100 || o.officeDays > 7 || o.ptoDays > 100 || o.matchPct > 100) return null;
  const match = (o.salary * o.matchPct) / 100;
  const premiums = o.premiumMonthly * 12;
  const commuteCost = o.commuteCostMonthly * 12;
  const total = o.salary + o.bonus + match - premiums - commuteCost;
  const workWeeks = 52 - o.ptoDays / 5;
  const workHours = workWeeks * o.hoursWeek;
  const commuteHours = ((o.commuteMinutes * 2) / 60) * o.officeDays * workWeeks;
  return {
    match,
    premiums,
    commuteCost,
    total,
    year1: total + o.signing,
    workHours,
    commuteHours,
    hourly: total / workHours,
    hourlyWithCommute: total / (workHours + commuteHours),
  };
}

export interface CareerSwitch {
  currentPay: number; // yearly
  newPay: number; // yearly starting pay in the new career
  trainingMonths: number;
  trainingIncome: number; // yearly income while training (part-time work), $
  trainingCost: number; // tuition, fees, tools: paid up front
  raiseOld: number; // % a year
  raiseNew: number; // % a year
  years: number; // horizon
}

/**
 * Month-by-month cumulative earnings on both paths. The new path earns `trainingIncome` during training, pays
 * `trainingCost` at the start, then `newPay`; raises apply every 12 months from today (old path) or from the
 * first month in the new job (new path). Returns the first month the new path catches up, or null.
 */
export function careerSwitch(s: CareerSwitch) {
  if (!ok(s.currentPay, s.newPay, s.trainingMonths, s.trainingIncome, s.trainingCost, s.years)) return null;
  if (!(s.newPay > 0) || !(s.years >= 1) || s.years > 40 || s.trainingMonths > 120) return null;
  if (!Number.isFinite(s.raiseOld) || !Number.isFinite(s.raiseNew) || s.raiseOld <= -100 || s.raiseNew <= -100)
    return null;
  const months = Math.round(s.years * 12);
  let old = 0;
  let neu = -s.trainingCost;
  let breakEven: number | null = null;
  const yearly: { year: number; old: number; neu: number }[] = [];
  for (let m = 0; m < months; m++) {
    old += (s.currentPay * (1 + s.raiseOld / 100) ** Math.floor(m / 12)) / 12;
    if (m < s.trainingMonths) neu += s.trainingIncome / 12;
    else neu += (s.newPay * (1 + s.raiseNew / 100) ** Math.floor((m - s.trainingMonths) / 12)) / 12;
    if (breakEven === null && m >= s.trainingMonths && neu >= old) breakEven = m + 1;
    if ((m + 1) % 12 === 0) yearly.push({ year: (m + 1) / 12, old, neu });
  }
  if (s.trainingMonths === 0 && s.trainingCost === 0 && s.newPay >= s.currentPay) breakEven = 0;
  return { breakEven, yearly, diff: neu - old, old, neu };
}
