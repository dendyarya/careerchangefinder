import { describe, expect, it } from "vitest";
import { convertPay, equivalentSalary, ordinal, payPercentile, payVerdict } from "../pay";
import rpp from "@/data/processed/rpp.json";

describe("convertPay", () => {
  it("uses 2,080 hours by default", () => {
    const r = convertPay(52000, "annual")!;
    expect(r.hourly).toBeCloseTo(25);
    expect(r.weekly).toBeCloseTo(1000);
    expect(r.biweekly).toBeCloseTo(2000);
    expect(r.monthly).toBeCloseTo(4333.33, 1);
    expect(r.semimonthly).toBeCloseTo(2166.67, 1);
    expect(r.daily).toBeCloseTo(200);
    expect(convertPay(25, "hourly")!.annual).toBe(52000);
  });
  it("respects hours and weeks", () => {
    expect(convertPay(20, "hourly", 30, 50)!.annual).toBe(30000);
    expect(convertPay(30000, "annual", 30, 50)!.hourly).toBeCloseTo(20);
  });
  it("rejects bad input", () => {
    for (const [a, h, w, d] of [
      [0, 40, 52, 5],
      [-5, 40, 52, 5],
      [NaN, 40, 52, 5],
      [10, 0, 52, 5],
      [10, 200, 52, 5],
      [10, 40, 53, 5],
      [10, 40, 52, 8],
    ])
      expect(convertPay(a!, "hourly", h, w, d)).toBeNull();
  });
});

describe("payPercentile", () => {
  const p = { p10: 30000, p25: 40000, median: 50000, p75: 70000, p90: 90000 };
  it("interpolates between points", () => {
    expect(payPercentile(50000, p)).toEqual({ pct: 50 });
    expect(payPercentile(45000, p)).toEqual({ pct: 37.5 });
    expect(payPercentile(80000, p)).toEqual({ pct: 82.5 });
    expect(payPercentile(30000, p)).toEqual({ pct: 10 });
    expect(payPercentile(90000, p)).toEqual({ pct: 90 });
  });
  it("reports outside the range", () => {
    expect(payPercentile(20000, p)).toEqual({ below: 10 });
    expect(payPercentile(120000, p)).toEqual({ above: 90 });
  });
  it("skips missing points", () => {
    expect(payPercentile(120000, { ...p, p90: null })).toEqual({ above: 75 });
    expect(payPercentile(50000, { median: 50000 })).toBeNull();
    expect(payPercentile(0, p)).toBeNull();
  });
  it("verdicts", () => {
    expect(payVerdict({ below: 10 })).toBe("low");
    expect(payVerdict({ pct: 20 })).toBe("below");
    expect(payVerdict({ pct: 25 })).toBe("typical");
    expect(payVerdict({ pct: 75 })).toBe("typical");
    expect(payVerdict({ pct: 80 })).toBe("above");
    expect(payVerdict({ above: 90 })).toBe("high");
  });
});

describe("equivalentSalary", () => {
  it("scales by the price ratio", () => {
    expect(equivalentSalary(70000, 100, 110)).toBeCloseTo(77000);
    expect(equivalentSalary(70000, 110, 110)).toBe(70000);
    expect(equivalentSalary(0, 100, 110)).toBeNull();
    expect(equivalentSalary(70000, 0, 110)).toBeNull();
  });
  it("BEA 2025 data has 51 areas with the published extremes", () => {
    expect(rpp.states).toHaveLength(51);
    const by = Object.fromEntries(rpp.states.map((s) => [s.abbr, s]));
    expect(by.CA!.all).toBe(111.3);
    expect(by.AR!.all).toBe(86.1);
    expect(by.CA!.housing).toBe(153.8);
    expect(by.AR!.housing).toBe(58.2);
  });
});

describe("ordinal", () => {
  it("uses the right suffix", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 36, 41.6, 51, 62, 73, 90, 111, 112].map(ordinal)).toEqual([
      "1st",
      "2nd",
      "3rd",
      "4th",
      "11th",
      "12th",
      "13th",
      "21st",
      "22nd",
      "23rd",
      "36th",
      "42nd",
      "51st",
      "62nd",
      "73rd",
      "90th",
      "111th",
      "112th",
    ]);
  });
});
