"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { money } from "@/lib/format";
import {
  TESTS,
  decodeStyle,
  encodeStyle,
  itemsOf,
  matchStyleTest,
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
const OTHERS: { id: TestId; href: string; title: string; text: string }[] = [
  { id: "leadership", href: "/leadership-style-test", title: "How do you lead?", text: "Find your leadership style." },
  { id: "communication", href: "/communication-style-test", title: "How do you communicate?", text: "Find your communication style." },
  { id: "conflict", href: "/conflict-style-test", title: "How do you handle conflict?", text: "Find your conflict style." },
  { id: "team", href: "/team-role-test", title: "What role do you play in a team?", text: "Find your team role." },
];
const QUESTION: Record<TestId, string> = {
  leadership: "How well does this describe you when you lead?",
  communication: "How well does this describe how you communicate?",
  conflict: "How well does this describe you in a disagreement?",
  team: "How well does this describe you in a team?",
};

export function StyleTest({ id, hashKey }: { id: TestId; hashKey: string }) {
  const t = TESTS[id];
  const about = Object.fromEntries(t.scales.map((s) => [s.id, s.about]));
  const [scores, setScores] = useState<ScaleScore[] | null>(null);
  const [careers, setCareers] = useState<StyleTestCareer[] | null>(null);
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
        .then(setCareers, () => setCareers([]));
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
  const second = order[1];
  const n = t.items.length;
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
            title={`Your main style: ${top.name}${second && second.score === top.score ? ` and ${second.name}` : ""}`}
            text={`${about[top.id]} Most people use more than one style; below are all ${t.scales.length}, and careers whose day-to-day work rewards your strongest ones, according to O*NET.`}
            onRetake={() => setScores(null)}
          />

          <section aria-label={`Your ${t.scales.length} scores`} className="grid gap-4 md:grid-cols-2">
            {order.map((s) => (
              <ScaleBar key={s.id} name={s.name} score={s.score} position={s.position} about={about[s.id]!} />
            ))}
          </section>
          <p className="m-0 -mt-4 text-small text-muted">
            Each style is the sum of 3 statements (3–15). Scores compare your answers with each other, not with other
            people.
          </p>

          <section aria-labelledby={`${hashKey}-careers`} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id={`${hashKey}-careers`} className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
                Careers that suit your style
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
            {careers === null ? (
              <p className="m-0 text-muted">Loading careers…</p>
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
                        {c.strong.length ? `Strong fit for ${c.strong.join(" and ")} · ` : ""}Fit {Math.round(c.fit)}/100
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
                    {s.name}:{" "}
                    {s.features
                      .map((f) => {
                        const [kind, name] = f.replace("!", "").split(":") as [string, string];
                        const low = f.includes("!") ? "low " : "";
                        return kind === "riasec"
                          ? `${low}O*NET interest ${name}`
                          : kind === "skill"
                            ? `${low}O*NET skill ${name}`
                            : `${low}O*NET work context: ${name.replace("_", " ")}`;
                      })
                      .join(", ")}
                  </li>
                ))}
              </ul>
              <p className="m-0 mt-2">
                Each element is a percentile across the 875 careers with a full page (O*NET 31.0). Styles you score high on count most;
                styles you score low on barely count. Pay: BLS OEWS May 2025 national median. A starting point, not
                career advice.
              </p>
            </details>
          </section>

          <section className="grid gap-5 md:grid-cols-3">
            {OTHERS.filter((o) => o.id !== id).map((o) => (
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
