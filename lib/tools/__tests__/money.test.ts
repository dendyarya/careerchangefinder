import { describe, expect, it } from "vitest";
import { careerSwitch, offerValue, overtime, pctChange, raise, realRaise, type Offer } from "../money";

describe("raise", () => {
  it("percent and dollar raises", () => {
    expect(raise(50000, "pct", 4)).toEqual({ newPay: 52000, diff: 2000, pct: 4 });
    expect(raise(50000, "amount", 2500)!.pct).toBeCloseTo(5);
    expect(raise(50000, "pct", -10)!.newPay).toBe(45000);
    expect(raise(0, "pct", 4)).toBeNull();
    expect(raise(50000, "pct", NaN)).toBeNull();
    expect(raise(50000, "amount", -60000)).toBeNull();
  });
  it("percent change and real raise", () => {
    expect(pctChange(50000, 55000)).toBeCloseTo(10);
    expect(pctChange(0, 5)).toBeNull();
    expect(realRaise(3.7, 3.7)).toBeCloseTo(0);
    expect(realRaise(5, 3.7)).toBeCloseTo(1.2536, 3);
  });
});

describe("overtime", () => {
  it("time and a half over 40", () => {
    const r = overtime(20, 40, 10)!;
    expect(r.regularPay).toBe(800);
    expect(r.otRate).toBe(30);
    expect(r.otPay).toBe(300);
    expect(r.total).toBe(1100);
    expect(r.avgRate).toBe(22);
  });
  it("double time", () => {
    expect(overtime(20, 40, 4, 1.5, 2)!.total).toBe(800 + 120 + 80);
  });
  it("rejects bad input", () => {
    expect(overtime(0, 40, 5)).toBeNull();
    expect(overtime(20, -1, 5)).toBeNull();
    expect(overtime(20, 100, 80)).toBeNull();
    expect(overtime(20, 40, 5, 0.5)).toBeNull();
  });
});

describe("offerValue", () => {
  const base: Offer = {
    salary: 80000,
    bonus: 5000,
    signing: 3000,
    matchPct: 4,
    premiumMonthly: 200,
    ptoDays: 15,
    hoursWeek: 40,
    commuteMinutes: 30,
    officeDays: 5,
    commuteCostMonthly: 100,
  };
  it("totals pay and benefits", () => {
    const r = offerValue(base)!;
    expect(r.match).toBe(3200);
    expect(r.total).toBe(80000 + 5000 + 3200 - 2400 - 1200);
    expect(r.year1).toBe(r.total + 3000);
    expect(r.workHours).toBe(49 * 40);
    expect(r.commuteHours).toBe(49 * 5);
    expect(r.hourlyWithCommute).toBeCloseTo(84600 / (1960 + 245));
  });
  it("remote job has no commute hours", () => {
    expect(offerValue({ ...base, officeDays: 0 })!.commuteHours).toBe(0);
    expect(offerValue({ ...base, salary: 0 })).toBeNull();
    expect(offerValue({ ...base, officeDays: 8 })).toBeNull();
  });
});

describe("careerSwitch", () => {
  const s = {
    currentPay: 40000,
    newPay: 60000,
    trainingMonths: 12,
    trainingIncome: 20000,
    trainingCost: 10000,
    raiseOld: 0,
    raiseNew: 0,
    years: 10,
  };
  it("finds the break-even month", () => {
    // year 1: old 40k, new 20k - 10k = 10k (30k behind); then +20k/yr -> 18 more months
    const r = careerSwitch(s)!;
    expect(r.breakEven).toBe(30);
    expect(r.yearly).toHaveLength(10);
    expect(r.diff).toBeCloseTo(10000 + 9 * 60000 - 400000);
  });
  it("never breaks even when the new job pays less", () => {
    expect(careerSwitch({ ...s, newPay: 35000 })!.breakEven).toBeNull();
  });
  it("immediate when no training and more pay", () => {
    expect(careerSwitch({ ...s, trainingMonths: 0, trainingCost: 0 })!.breakEven).toBe(0);
  });
  it("applies raises yearly", () => {
    const r = careerSwitch({ ...s, trainingMonths: 0, trainingCost: 0, raiseOld: 10, raiseNew: 0, years: 2 })!;
    expect(r.old).toBeCloseTo(40000 + 44000);
  });
  it("rejects bad input", () => {
    expect(careerSwitch({ ...s, years: 0 })).toBeNull();
    expect(careerSwitch({ ...s, newPay: 0 })).toBeNull();
    expect(careerSwitch({ ...s, trainingCost: -1 })).toBeNull();
  });
});

describe("careerSwitch cross-check against a closed-form re-implementation", () => {
  // cumulative pay after m months for yearly pay p, growing g% every 12 months from month 0
  const cum = (p: number, g: number, m: number) => {
    let t = 0;
    const full = Math.floor(m / 12);
    for (let k = 0; k < full; k++) t += p * (1 + g / 100) ** k;
    return t + ((m % 12) / 12) * p * (1 + g / 100) ** full;
  };
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  it("matches on 300 random cases", () => {
    for (let c = 0; c < 300; c++) {
      const s = {
        currentPay: 20000 + rnd() * 80000,
        newPay: 20000 + rnd() * 100000,
        trainingMonths: Math.floor(rnd() * 36),
        trainingIncome: rnd() * 30000,
        trainingCost: rnd() * 40000,
        raiseOld: rnd() * 6,
        raiseNew: rnd() * 6,
        years: 1 + Math.floor(rnd() * 20),
      };
      const r = careerSwitch(s)!;
      const M = s.years * 12;
      const oldAt = (m: number) => cum(s.currentPay, s.raiseOld, m);
      const newAt = (m: number) =>
        -s.trainingCost +
        (s.trainingIncome / 12) * Math.min(m, s.trainingMonths) +
        (m > s.trainingMonths ? cum(s.newPay, s.raiseNew, m - s.trainingMonths) : 0);
      expect(r.old).toBeCloseTo(oldAt(M), 4);
      expect(r.neu).toBeCloseTo(newAt(M), 4);
      let be: number | null = null;
      for (let m = s.trainingMonths + 1; m <= M; m++)
        if (newAt(m) >= oldAt(m) - 1e-6) {
          be = m;
          break;
        }
      if (s.trainingMonths === 0 && s.trainingCost === 0 && s.newPay >= s.currentPay) be = 0;
      expect(r.breakEven).toBe(be);
    }
  });
});
