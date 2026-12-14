import { describe, expect, it } from "vitest";
import { matchProfile, partsTaken, type ProfileCareer } from "../profileMatch";
import type { ScaleScore } from "../workTests";

const career = (slug: string, riasec: Record<string, number>, styles: string[], attrs: Record<string, number | null>, jz = 3): ProfileCareer => ({
  slug,
  title: slug,
  job_zone: jz,
  median: 50000,
  riasec,
  attrs,
  styles,
});
const careers = [
  career("artist", { R: 1, I: 2, A: 7, S: 2, E: 2, C: 1 }, ["Innovation"], { freedom: 0.9, lead: 0.2, pay: 0.3, contact: 0.2, repetition: 0.1, regular_schedule: 0.3, long_hours: 0.3 }),
  career("clerk", { R: 2, I: 1, A: 1, S: 2, E: 2, C: 7 }, ["Attention to Detail"], { freedom: 0.2, lead: 0.1, pay: 0.2, contact: 0.4, repetition: 0.9, regular_schedule: 0.9, long_hours: 0.1 }),
  career("manager", { R: 1, I: 2, A: 1, S: 3, E: 7, C: 4 }, ["Leadership Orientation"], { freedom: 0.8, lead: 0.95, pay: 0.9, contact: 0.9, repetition: 0.3, regular_schedule: 0.5, long_hours: 0.8 }, 4),
];
const s = (name: string, score: number): ScaleScore => ({ id: name, name, score, position: (score - 3) / 12 });

describe("career profile", () => {
  it("returns nothing without results", () => {
    expect(matchProfile({}, careers)).toEqual([]);
    expect(partsTaken({})).toEqual([]);
  });
  it("ranks by interests alone", () => {
    const r = matchProfile({ interests: { R: 1, I: 1, A: 1, S: 1, E: 2, C: 9 } }, careers);
    expect(r[0]!.slug).toBe("clerk");
    expect(r[0]!.parts).toHaveProperty("interests");
  });
  it("combines parts equally and reports shared styles", () => {
    const r = matchProfile(
      {
        interests: { R: 1, I: 1, A: 1, S: 2, E: 9, C: 3 },
        workStyles: [s("Leadership Orientation", 15), s("Innovation", 5), s("Attention to Detail", 6)],
      },
      careers,
    );
    expect(r[0]!.slug).toBe("manager");
    expect(r[0]!.sharedStyles).toEqual(["Leadership Orientation"]);
    expect(Object.keys(r[0]!.parts).sort()).toEqual(["interests", "workStyles"]);
  });
  it("leaves out a part whose scores are all the same", () => {
    const flat = { R: 5, I: 5, A: 5, S: 5, E: 5, C: 5 };
    expect(partsTaken({ interests: flat })).toEqual([]);
    expect(matchProfile({ interests: flat }, careers)).toEqual([]);
    const r = matchProfile({ interests: flat, workStyles: [s("Leadership Orientation", 15), s("Innovation", 5)] }, careers);
    expect(Object.keys(r[0]!.parts)).toEqual(["workStyles"]);
  });
  it("applies the Job Zone limit", () => {
    const r = matchProfile({ interests: { R: 1, I: 1, A: 1, S: 2, E: 9, C: 3 } }, careers, { maxJobZone: 3 });
    expect(r.map((x) => x.slug)).not.toContain("manager");
  });
});
