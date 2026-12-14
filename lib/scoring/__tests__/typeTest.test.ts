import { describe, expect, it } from "vitest";
import { TYPE_TEST, decodeType, encodeType, matchTypeTest, scoreTypeTest, typeCode } from "../typeTest";
import type { StyleTestCareer } from "../styleTests";

type L = 1 | 2 | 3 | 4 | 5;
const answer = (f: (key: string, dim: string) => L) =>
  Object.fromEntries(TYPE_TEST.items.map((i) => [i.id, f(i.key, i.dim)])) as Record<number, L>;

describe("16 types test", () => {
  it("has 8 statements per pair, 4 toward each side", () => {
    for (const d of TYPE_TEST.dims) {
      const its = TYPE_TEST.items.filter((i) => i.dim === d.id);
      expect(its).toHaveLength(8);
      expect(its.filter((i) => i.key === "a")).toHaveLength(4);
    }
    expect(new Set(TYPE_TEST.items.map((i) => i.text)).size).toBe(32);
  });

  it("agreeing with every first-side statement gives ESTJ at 100%", () => {
    const d = scoreTypeTest(answer((k) => (k === "a" ? 5 : 1)));
    expect(typeCode(d)).toBe("ESTJ");
    expect(d.every((x) => x.sum === 40 && x.pct === 100 && !x.borderline)).toBe(true);
    expect(typeCode(scoreTypeTest(answer((k) => (k === "a" ? 1 : 5))))).toBe("INFP");
  });

  it("neutral answers are borderline and break ties toward the second side", () => {
    const d = scoreTypeTest(answer(() => 3));
    expect(typeCode(d)).toBe("INFP");
    expect(d.every((x) => x.borderline && x.pct === 50)).toBe(true);
  });

  it("throws on missing answers", () => {
    const a = answer(() => 3);
    delete a[1];
    expect(() => scoreTypeTest(a)).toThrow();
  });

  it("encodes and decodes", () => {
    const d = scoreTypeTest(answer((k, dim) => (dim === "tf" ? (k === "a" ? 2 : 4) : k === "a" ? 4 : 2)));
    const code = encodeType(d);
    expect(decodeType(code)!.map((x) => x.sum)).toEqual(d.map((x) => x.sum));
    expect(decodeType("07-20-20-20")).toBeNull();
    expect(decodeType("20-20-20")).toBeNull();
    expect(decodeType("41-20-20-20")).toBeNull();
  });

  it("matches careers on the preferred side only", () => {
    const feats = TYPE_TEST.dims.flatMap((d) => [...d.a.features, ...d.b.features]).map((f) => f.replace("!", ""));
    const mk = (slug: string, v: number): StyleTestCareer => ({
      slug,
      title: slug,
      job_zone: 2,
      median: 50000,
      f: Object.fromEntries(
        feats.map((f) => [f, f.startsWith("attr:contact") || f.startsWith("attr:public") ? v : 0.5]),
      ),
    });
    const extravert = scoreTypeTest(answer((k, dim) => (dim === "ei" ? (k === "a" ? 5 : 1) : 3)));
    const m = matchTypeTest(extravert, [mk("quiet", 0.1), mk("people", 0.9)]);
    expect(m[0]!.slug).toBe("people");
    const introvert = scoreTypeTest(answer((k, dim) => (dim === "ei" ? (k === "a" ? 1 : 5) : 3)));
    expect(matchTypeTest(introvert, [mk("quiet", 0.1), mk("people", 0.9)])[0]!.slug).toBe("quiet");
    expect(matchTypeTest(scoreTypeTest(answer(() => 3)), [mk("a", 0.5)])).toHaveLength(0);
  });
});
