import { describe, expect, it } from "vitest";
import ws from "@/data/tests/work-style-test.json";
import wm from "@/data/tests/work-motivation-test.json";
import {
  decodeScores,
  encodeScores,
  matchMotivationCareers,
  matchStyleCareers,
  percentiles,
  scoreWorkMotivation,
  scoreWorkStyles,
  type Likert,
  type MotivationCareer,
  type ScaleScore,
} from "../workTests";

const all = (items: { id: number }[], v: Likert) => Object.fromEntries(items.map((i) => [i.id, v]));
const sc = (id: string, name: string, score: number): ScaleScore => ({ id, name, score, position: (score - 3) / 12 });

describe("test data", () => {
  it("work style: 10 styles x 3 statements, one reversed each", () => {
    expect(ws.items).toHaveLength(30);
    for (const s of ws.styles) {
      const its = ws.items.filter((i) => i.style === s.id);
      expect(its).toHaveLength(3);
      expect(its.filter((i) => i.key === "-")).toHaveLength(1);
    }
  });
  it("motivation: 8 motivators x 3 statements", () => {
    expect(wm.items).toHaveLength(24);
    for (const m of wm.motivators) expect(wm.items.filter((i) => i.motivator === m.id)).toHaveLength(3);
  });
});

describe("scoring", () => {
  it("work style: all 'Very like me' gives 5+5+1 = 11 per style", () => {
    expect(scoreWorkStyles(all(ws.items, 5)).every((s) => s.score === 11)).toBe(true);
  });
  it("work style: all neutral gives 9 (middle)", () => {
    expect(scoreWorkStyles(all(ws.items, 3)).every((s) => s.score === 9 && s.position === 0.5)).toBe(true);
  });
  it("motivation: all 'Essential' gives 15", () => {
    expect(scoreWorkMotivation(all(wm.items, 5)).every((s) => s.score === 15 && s.position === 1)).toBe(true);
  });
  it("throws on a missing answer", () => {
    const a = all(wm.items, 3);
    delete a[1];
    expect(() => scoreWorkMotivation(a)).toThrow();
  });
  it("share code round-trips and rejects bad input", () => {
    const s = scoreWorkMotivation(all(wm.items, 4));
    expect(decodeScores(encodeScores(s), wm.motivators)).toEqual(s);
    expect(decodeScores("99-12", wm.motivators)).toBeNull();
    expect(decodeScores(Array(8).fill("02").join("-"), wm.motivators)).toBeNull();
  });
});

describe("career links", () => {
  it("percentiles use average ranks and keep nulls", () => {
    expect(percentiles([10, null, 20, 20])).toEqual([1 / 3, null, 2.5 / 3, 2.5 / 3]);
  });
  it("work style: rare strong styles rank first, low styles count against", () => {
    const scores = [sc("leadership", "Leadership Orientation", 15), sc("detail", "Attention to Detail", 3)];
    const careers = [
      { slug: "a", title: "A", median: 1, styles: ["Leadership Orientation"] },
      { slug: "b", title: "B", median: 1, styles: ["Leadership Orientation", "Attention to Detail"] },
      { slug: "c", title: "C", median: 1, styles: ["Attention to Detail"] },
      { slug: "d", title: "D", median: 1, styles: ["Attention to Detail"] },
    ];
    const r = matchStyleCareers(scores, careers);
    expect(r.map((c) => c.slug)).toEqual(["a", "b"]);
    expect(r[0]!.shared).toEqual(["Leadership Orientation"]);
  });
  it("motivation: what you rate high drives the ranking; low never penalizes", () => {
    const scores = wm.motivators.map((m) => sc(m.id, m.name, m.id === "earnings" ? 15 : 3));
    const mk = (slug: string, pay: number): MotivationCareer => ({
      slug,
      title: slug,
      job_zone: 2,
      median: 1,
      riasec: { S: 1, A: 1 },
      attrs: { pay, freedom: 0.5, lead: 0.5, contact: 0.5, repetition: 0.5, regular_schedule: 0.5, long_hours: 0.5 },
    });
    const r = matchMotivationCareers(scores, [mk("low", 0.1), mk("high", 0.9)]);
    expect(r[0]!.slug).toBe("high");
    expect(r[0]!.fit).toBe(90);
    expect(r[0]!.strong).toEqual(["Earnings"]);
    expect(matchMotivationCareers(scores, [mk("x", 0.9)], { maxJobZone: 1 })).toHaveLength(0);
  });
});
