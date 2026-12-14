import { describe, expect, it } from "vitest";
import b5 from "@/data/tests/big-five-ipip120.json";
import ws from "@/data/tests/work-style-test.json";
import { band, decode120, encode120, score120, workStylesFrom, type Answer } from "../bigFive120";

const all = (v: Answer) => Object.fromEntries(b5.items.map((i) => [i.id, v]));

describe("IPIP-NEO-120 data", () => {
  it("has 120 items, 4 per facet, 30 facets in 5 domains", () => {
    expect(b5.items).toHaveLength(120);
    expect(b5.facets).toHaveLength(30);
    for (const f of b5.facets) expect(b5.items.filter((i) => i.facet === f.code)).toHaveLength(4);
    expect(new Set(b5.items.map((i) => i.id)).size).toBe(120);
  });
  it("matches Johnson's keys for known items", () => {
    const k = (t: string) => b5.items.find((i) => i.text === t)!;
    expect(k("Worry about things")).toMatchObject({ key: "+", facet: "N1" });
    expect(k("Wait for others to lead the way")).toMatchObject({ key: "-", facet: "E3" });
    expect(k("Act without thinking")).toMatchObject({ key: "-", facet: "C6" });
  });
  it("maps every Work Style Test style", () => {
    const names = Object.keys(b5.work_style_map).filter((n) => n !== "_note");
    expect(names.sort()).toEqual(ws.styles.map((s) => s.name).sort());
  });
});

describe("scoring", () => {
  it("all 'neither' answers give 50 everywhere", () => {
    const r = score120(all(3));
    expect(r.facets.every((f) => f.sum === 12 && f.pct === 50 && f.band === "average")).toBe(true);
    expect(r.domains.every((d) => d.sum === 72 && d.pct === 50)).toBe(true);
  });
  it("reverses minus-keyed items", () => {
    const r = score120(all(5));
    const c6 = r.facets.find((f) => f.id === "C6")!; // all four items are minus-keyed
    expect(c6.sum).toBe(4);
    const n1 = r.facets.find((f) => f.id === "N1")!; // all plus-keyed
    expect(n1.sum).toBe(20);
  });
  it("bands are thirds", () => {
    expect([band(0), band(33), band(34), band(66), band(67), band(100)]).toEqual([
      "low",
      "low",
      "average",
      "average",
      "high",
      "high",
    ]);
  });
  it("rejects missing answers", () => {
    const a = all(3);
    delete a[7];
    expect(() => score120(a)).toThrow();
  });
  it("share code round-trips and rejects bad codes", () => {
    const r = score120(all(4));
    expect(decode120(encode120(r))).toEqual(r);
    expect(decode120("12-12")).toBeNull();
    expect(decode120(Array(30).fill("21").join("-"))).toBeNull();
  });
  it("derives work styles on the 3-15 scale, Stress Tolerance reversed from anxiety", () => {
    const styles = workStylesFrom(score120(all(3)));
    expect(styles).toHaveLength(10);
    expect(styles.every((s) => s.score === 9 && s.position === 0.5)).toBe(true);
    const calm = score120({ ...all(3), ...Object.fromEntries(b5.items.filter((i) => i.facet === "N1" || i.facet === "N6").map((i) => [i.id, i.key === "+" ? 1 : 5])) });
    expect(workStylesFrom(calm).find((s) => s.name === "Stress Tolerance")!.score).toBe(15);
  });
});
