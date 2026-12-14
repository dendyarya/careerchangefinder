/**
 * Free ability practice tests (our own questions; see data/tests/aptitude.json, built by
 * scripts/etl/build_aptitude.py). Not normed: the result is a raw score, never an IQ or percentile.
 * Share format: one character per question (the chosen option 0-4, or "x" for no answer).
 */
import apt from "@/data/tests/aptitude.json";

export interface AptQuestion {
  id: number;
  q: string;
  options: string[];
  answer: number;
  explain: string;
  passage?: string;
  note?: string;
  figure?: string;
  optionFigures?: boolean;
  mono?: boolean;
  table?: { caption: string; head: string[]; rows: (string | number)[][] };
}
export interface AptTest {
  slug: string;
  name: string;
  minutes: number;
  about: string;
  features: string[];
  questions: AptQuestion[];
}
export type AptId = keyof typeof apt.tests;
export const APT = apt.tests as unknown as Record<AptId, AptTest>;

export function scoreApt(test: AptTest, answers: Record<number, number>) {
  let correct = 0;
  for (const q of test.questions) if (answers[q.id] === q.answer) correct++;
  return { correct, total: test.questions.length };
}

export const encodeApt = (test: AptTest, answers: Record<number, number>) =>
  test.questions.map((q) => (answers[q.id] === undefined ? "x" : String(answers[q.id]))).join("");

export function decodeApt(test: AptTest, code: string): Record<number, number> | null {
  if (code.length !== test.questions.length) return null;
  const out: Record<number, number> = {};
  for (const [k, q] of test.questions.entries()) {
    const ch = code[k]!;
    if (ch === "x") continue;
    const v = Number(ch);
    if (!Number.isInteger(v) || v < 0 || v >= q.options.length) return null;
    out[q.id] = v;
  }
  return out;
}
