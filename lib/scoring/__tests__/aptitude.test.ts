import { describe, expect, it } from "vitest";
import { APT, decodeApt, encodeApt, scoreApt, type AptId } from "../aptitude";

const ids = Object.keys(APT) as AptId[];

describe("aptitude practice tests", () => {
  it("every question has distinct options and a valid keyed answer", () => {
    for (const id of ids) {
      const t = APT[id];
      expect(t.questions.length).toBeGreaterThanOrEqual(8);
      t.questions.forEach((q, k) => {
        expect(q.id).toBe(k + 1);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.options.length).toBeLessThanOrEqual(5);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        expect(q.explain.length).toBeGreaterThan(10);
      });
    }
  });

  it("scores and round-trips answers", () => {
    for (const id of ids) {
      const t = APT[id];
      const right = Object.fromEntries(t.questions.map((q) => [q.id, q.answer]));
      expect(scoreApt(t, right).correct).toBe(t.questions.length);
      expect(decodeApt(t, encodeApt(t, right))).toEqual(right);
      const none = decodeApt(t, "x".repeat(t.questions.length))!;
      expect(scoreApt(t, none).correct).toBe(0);
    }
  });

  it("rejects bad codes", () => {
    const t = APT.numerical;
    expect(decodeApt(t, "0".repeat(t.questions.length - 1))).toBeNull();
    expect(decodeApt(t, "9".repeat(t.questions.length))).toBeNull();
    expect(decodeApt(t, "a".repeat(t.questions.length))).toBeNull();
  });

  it("answers are not all in the same position", () => {
    for (const id of ids) {
      const pos = new Set(APT[id].questions.map((q) => q.answer));
      expect(pos.size).toBeGreaterThan(1);
    }
  });
});
