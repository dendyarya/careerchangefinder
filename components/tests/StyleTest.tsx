"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { money } from "@/lib/format";
import {
  TESTS,
  decodeStyle,
  featureLabel,
  encodeStyle,
  itemsOf,
  matchStyleTest,
  perScale,
  scoreStyleTest,
  type StyleTestCareer,
  type TestId,
} from "@/lib/scoring/styleTests";
import { ranked, type ScaleScore } from "@/lib/scoring/workTests";
import { LikertRunner, ResultHeader, ScaleBar } from "./LikertRunner";

const JZ_OPTIONS = [
  { value: 0, label: "Any amount of training" },
  { value: 2, label: "Little to some preparation (Job Zone 1–2)" },
  { value: 3, label: "Up to medium preparation (Job Zone 1–3)" },
  { value: 4, label: "Up to considerable preparation (Job Zone 1–4)" },
];
const WORK = ["leadership", "communication", "conflict", "team"] as const;
const OTHERS: { id: TestId | "types"; href: string; title: string; text: string }[] = [
  { id: "leadership", href: "/leadership-style-test", title: "How do you lead?", text: "Find your leadership style." },
  {
    id: "communication",
    href: "/communication-style-test",
    title: "How do you communicate?",
    text: "Find your communication style.",
  },
  {
    id: "conflict",
    href: "/conflict-style-test",
    title: "How do you handle conflict?",
    text: "Find your conflict style.",
  },
  { id: "team", href: "/team-role-test", title: "What role do you play in a team?", text: "Find your team role." },
  {
    id: "disc",
    href: "/disc-personality-test",
    title: "DISC Personality Test",
    text: "Dominance, Influence, Steadiness or Conscientiousness?",
  },
  {
    id: "enneagram",
    href: "/enneagram-test",
    title: "Enneagram Test",
    text: "Which of the nine types sounds most like you?",
  },
  {
    id: "emotional",
    href: "/emotional-intelligence-test",
    title: "Emotional Intelligence Test",
    text: "How you handle your own and other people's feelings.",
  },
  {
    id: "types",
    href: "/16-types-personality-test",
    title: "16 Types Personality Test",
    text: "Your four-letter type from Jung's preference pairs.",
  },
];
const QUESTION: Record<TestId, string> = {
  leadership: "How well does this describe you when you lead?",
  communication: "How well does this describe how you communicate?",
  conflict: "How well does this describe you in a disagreement?",
  team: "How well does this describe you in a team?",
  disc: "How well does this describe you?",
  enneagram: "How well does this describe you?",
  emotional: "How well does this describe you?",
};
/** What one scale is called in the result text. */
const NOUN: Record<TestId, [string, string]> = {
  leadership: ["style", "styles"],
  communication: ["style", "styles"],
  conflict: ["style", "styles"],
  team: ["role", "roles"],
  disc: ["style", "styles"],
  enneagram: ["type", "types"],
  emotional: ["area", "areas"],
};
const ENNEA_NEXT: Record<string, [string, string]> = Object.fromEntries(
  Array.from({ length: 9 }, (_, i) => [`t${i + 1}`, [`t${((i + 8) % 9) + 1}`, `t${((i + 1) % 9) + 1}`]]),
);

/** The result headline, e.g. "Your type: Type 1: The Improver, with a 9 wing (1w9)". */
function headline(id: TestId, order: ScaleScore[]): string {
  const top = order[0]!;
  const tied = order.filter((s) => s.score === top.score);
  const label = (s: ScaleScore) => (id === "disc" ? `${s.name} (${s.id.toUpperCase()})` : s.name);
  const lead =
    id === "enneagram"
      ? "Your type"
      : id === "emotional"
        ? "Your strongest area"
        : id === "team"
          ? "Your main role"
          : "Your main style";
  const [, many] = NOUN[id];
  if (tied.length === order.length) return `All ${order.length} ${many} scored the same`;
  if (tied.length > 2) return `${lead}: a tie between ${tied.length} ${many}`;
  if (tied.length === 2)
    return id === "enneagram"
      ? `${lead}: a tie between ${label(tied[0]!)} and ${label(tied[1]!)}`
      : `${lead}: ${label(tied[0]!)} and ${label(tied[1]!)}`;
  if (id === "enneagram") {
    const [l, r] = ENNEA_NEXT[top.id]!;
    const sl = order.find((s) => s.id === l)!;
    const sr = order.find((s) => s.id === r)!;
    const wing = sl.score === sr.score ? null : sl.score > sr.score ? sl : sr;
    const n = top.id.slice(1);
    return wing
      ? `${lead}: ${top.name}, with ${wing.id === "t8" ? "an" : "a"} ${wing.id.slice(1)} wing (${n}w${wing.id.slice(1)})`
      : `${lead}: ${top.name}`;
  }
  return `${lead}: ${label(top)}`;
}
const INTRO_TAIL: Record<TestId, string> = {
  leadership: "Most people use more than one style",
  communication: "Most people use more than one style",
  conflict: "Most people use more than one style",
  team: "Most people play more than one role",
  disc: "Everyone has some of all four styles",
  enneagram: "Most people see something of themselves in several types",
  emotional: "Emotional skills can be learned and improved",
};

export function StyleTest({ id, hashKey }: { id: TestId; hashKey: string }) {
  const t = TESTS[id];
  const about = Object.fromEntries(t.scales.map((s) => [s.id, s.about]));
  const [scores, setScores] = useState<ScaleScore[] | null>(null);
  const [careers, setCareers] = useState<StyleTestCareer[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [maxJz, setMaxJz] = useState(0);
  const re = useMemo(() => new RegExp(`^#${hashKey}=([\\d-]+)$`), [hashKey]);

  // shared result: #<key>=09-12-... (one pair of digits per style). The hash never reaches our server.
  useEffect(() => {
    void Promise.resolve().then(() => {
      const m = re.exec(window.location.hash);
      const s = m ? decodeStyle(id, m[1]!) : null;
      if (s) setScores(s);
    });
  }, [id, re]);

  useEffect(() => {
    if (scores && !careers)
      fetch("/style-tests-data.json")
        .then((r) => r.json() as Promise<StyleTestCareer[]>)
        .then(setCareers, () => setLoadFailed(true));
  }, [scores, careers]);

  const matches = useMemo(
    () => (scores && careers ? matchStyleTest(id, scores, careers, { maxJobZone: maxJz || undefined }) : []),
    [id, scores, careers, maxJz],
  );

  function onFinish(a: Record<number, 1 | 2 | 3 | 4 | 5>) {
    const s = scoreStyleTest(id, a);
    setScores(s);
    window.history.replaceState(null, "", `#${hashKey}=${encodeStyle(s)}`);
  }

  const order = scores ? ranked(scores) : [];
  const top = order[0];
  const n = t.items.length;
  const k = n / t.scales.length;
  const [one, many] = NOUN[id];
  const isWork = (x: string) => (WORK as readonly string[]).includes(x);
  const others = OTHERS.filter((o) => o.id !== id && isWork(o.id) === isWork(id));
  return (
    <LikertRunner
      storageKey={`ccf-${t.slug}-v1`}
      testName={t.name}
      introTitle={`${n} statements · about ${Math.max(2, Math.round(n / 6))} minutes`}
      instructions={t.instructions}
      question={QUESTION[id]}
      items={itemsOf(id)}
      scale={t.scale}
      hasResult={scores !== null}
      onFinish={onFinish}
    >
      {scores && top && (
        <div className="flex flex-col gap-8">
          <ResultHeader
            id={`${hashKey}-result`}
            title={headline(id, order)}
            text={`${about[top.id]} ${INTRO_TAIL[id]}; below are all ${t.scales.length} ${many}, and careers whose day-to-day work rewards your strongest ones, according to O*NET.`}
            onRetake={() => setScores(null)}
          />

          <section aria-label={`Your ${t.scales.length} scores`} className="grid gap-4 md:grid-cols-2">
            {order.map((s) => (
              <ScaleBar
                key={s.id}
                name={s.name}
                score={s.score}
                position={s.position}
                about={about[s.id]!}
                max={5 * perScale(id, s.id)}
              />
            ))}
          </section>
          <p className="m-0 -mt-4 text-small text-muted">
            Each {one} is the sum of {Number.isInteger(k) ? k : "its"} statements
            {Number.isInteger(k) ? ` (${k}–${5 * k})` : ""}. Scores compare your answers with each other, not with other
            people.
          </p>

          <section aria-labelledby={`${hashKey}-careers`} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id={`${hashKey}-careers`} className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
                Careers that suit your {id === "emotional" ? "strengths" : one}
              </h2>
              <label className="flex w-full max-w-full flex-col gap-1 text-small font-bold sm:w-auto">
                Training you are open to
                <select
                  value={maxJz}
                  onChange={(e) => setMaxJz(Number(e.target.value))}
                  className="h-11 w-full max-w-full rounded-md border-[1.5px] border-field-border bg-white px-3 text-[16px] font-normal"
                >
                  {JZ_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {loadFailed ? (
              <p className="m-0 text-muted">
                The career list could not load. Check your connection and reload the page.
              </p>
            ) : careers === null ? (
              <p className="m-0 text-muted">Loading careers…</p>
            ) : scores.every((x) => x.position === 0) ? (
              <p className="m-0 text-muted">
                You chose the lowest answer for every {one}, so there is nothing to match careers on. Try answering
                again with your first reaction.
              </p>
            ) : matches.length === 0 ? (
              <p className="m-0 text-muted">No careers match this training level. Try a wider choice.</p>
            ) : (
              <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
                {matches.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/careers/${c.slug}`}
                      className="flex flex-col gap-1 rounded-md border-[1.5px] border-mist px-4 py-3.5 text-ink no-underline hover:border-primary"
                    >
                      <span className="flex justify-between gap-3 font-bold">
                        <span>{c.title}</span>
                        <span className="shrink-0 font-display text-muted tabular">{money(c.median)}</span>
                      </span>
                      <span className="text-small text-muted">
                        {c.strong.length ? `Strong fit for ${c.strong.join(" and ")} · ` : ""}Fit {Math.round(c.fit)}
                        /100
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <details className="text-small text-muted">
              <summary className="cursor-pointer font-bold">How careers are matched</summary>
              <ul className="m-0 mt-2 pl-5">
                {t.scales.map((s) => (
                  <li key={s.id}>
                    {s.name}: {s.features.map(featureLabel).join(", ")}
                  </li>
                ))}
              </ul>
              <p className="m-0 mt-2">
                Each element is a percentile across the 875 careers with a full page (O*NET 31.0).{" "}
                {many[0]!.toUpperCase() + many.slice(1)} you score high on count most; {many} you score low on barely
                count. Pay: BLS OEWS May 2025 national median. A starting point, not career advice.
              </p>
            </details>
          </section>

          <section className="grid gap-5 md:grid-cols-3">
            {others.map((o) => (
              <Link
                key={o.id}
                href={o.href}
                className="flex flex-col gap-2 rounded-lg border-[1.5px] border-mist p-6 text-ink no-underline hover:border-primary hover:text-ink"
              >
                <span className="font-display text-[20px] font-bold">{o.title}</span>
                <span className="text-muted">{o.text}</span>
                <span className="font-extrabold text-primary">Take the test →</span>
              </Link>
            ))}
          </section>
        </div>
      )}
    </LikertRunner>
  );
}
