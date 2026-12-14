import { describe, expect, it } from "vitest";
import skills from "@/data/processed/skills.json";
import ca from "@/data/tests/career-attributes.json";
import {
  TESTS,
  decodeStyle,
  encodeStyle,
  matchStyleTest,
  scaleValue,
  scoreStyleTest,
  type Likert,
  type StyleTestCareer,
  type TestId,
} from "../styleTests";

const ids = Object.keys(TESTS) as TestId[];
const all = (id: TestId, v: Likert) => Object.fromEntries(TESTS[id].items.map((i) => [i.id, v]));

describe("style test data", () => {
  it("3 statements per scale, one reversed, unique ids", () => {
    for (const id of ids) {
      const t = TESTS[id];
      expect(new Set(t.items.map((i) => i.id)).size).toBe(t.items.length);
      for (const s of t.scales) {
        const its = t.items.filter((i) => i.scale === s.id);
        if (id === "skills") expect(its).toHaveLength(1);
        else {
          expect(its.length).toBeGreaterThanOrEqual(3);
          expect(its.filter((i) => i.key === "-").length).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });
  it("every element exists in the O*NET data", () => {
    const skillNames = new Set(Object.keys(Object.values(skills as Record<string, Record<string, number>>)[0]!));
    const attrNames = new Set(Object.keys(ca.careers[0]!.attrs));
    for (const id of ids)
      for (const s of TESTS[id].scales)
        for (const f of s.features) {
          const [kind, name] = f.replace("!", "").split(":") as [string, string];
          if (kind === "skill") expect(skillNames, f).toContain(name);
          else if (kind === "attr") expect(attrNames, f).toContain(name);
          else expect("RIASEC", f).toContain(name);
        }
  });
});

describe("scoring and matching", () => {
  it("all 'neither' answers put every scale in the middle; reversed items flip", () => {
    for (const id of ids) {
      expect(scoreStyleTest(id, all(id, 3)).every((s) => s.position === 0.5)).toBe(true);
      for (const s of scoreStyleTest(id, all(id, 5))) {
        const its = TESTS[id].items.filter((i) => i.scale === s.id);
        const minus = its.filter((i) => i.key === "-").length;
        expect(s.score).toBe(5 * (its.length - minus) + minus);
      }
    }
  });
  it("share codes round-trip", () => {
    const s = scoreStyleTest("conflict", all("conflict", 4));
    expect(decodeStyle("conflict", encodeStyle(s))).toEqual(s);
    expect(decodeStyle("conflict", "09-09")).toBeNull();
  });
  it("inverted elements count low values as a fit", () => {
    const c: StyleTestCareer = {
      slug: "x",
      title: "x",
      job_zone: 2,
      median: 1,
      f: { "attr:contact": 0.2, "attr:competition": 0.1, "attr:public": 0.3 },
    };
    expect(scaleValue(["attr:!contact", "attr:!competition", "attr:!public"], c)).toBeCloseTo(0.8);
  });
  it("ranks careers by the styles you score high on", () => {
    const careers: StyleTestCareer[] = [
      {
        slug: "boss",
        title: "Boss",
        job_zone: 4,
        median: 9,
        f: {
          "skill:Management of Personnel Resources": 0.95,
          "attr:lead": 0.95,
          "skill:Judgment and Decision Making": 0.9,
          "skill:Instructing": 0.2,
          "riasec:S": 0.2,
          "skill:Social Perceptiveness": 0.3,
          "skill:Coordination": 0.5,
          "attr:contact": 0.5,
          "skill:Time Management": 0.5,
          "skill:Persuasion": 0.5,
          "riasec:E": 0.6,
          "attr:competition": 0.5,
        },
      },
      {
        slug: "teacher",
        title: "Teacher",
        job_zone: 4,
        median: 8,
        f: {
          "skill:Management of Personnel Resources": 0.3,
          "attr:lead": 0.4,
          "skill:Judgment and Decision Making": 0.4,
          "skill:Instructing": 0.98,
          "riasec:S": 0.95,
          "skill:Social Perceptiveness": 0.9,
          "skill:Coordination": 0.5,
          "attr:contact": 0.6,
          "skill:Time Management": 0.5,
          "skill:Persuasion": 0.4,
          "riasec:E": 0.3,
          "attr:competition": 0.2,
        },
      },
    ];
    const coach = [
      { id: "directing", name: "Directing", score: 4, position: 1 / 12 },
      { id: "coaching", name: "Coaching", score: 15, position: 1 },
      { id: "collaborating", name: "Collaborating", score: 9, position: 0.5 },
      { id: "inspiring", name: "Inspiring", score: 6, position: 0.25 },
    ];
    const r = matchStyleTest("leadership", coach, careers);
    expect(r[0]!.slug).toBe("teacher");
    expect(r[0]!.strong).toEqual(["Coaching"]);
  });
});
