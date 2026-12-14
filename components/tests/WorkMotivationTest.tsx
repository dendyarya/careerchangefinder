"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import wm from "@/data/tests/work-motivation-test.json";
import { money } from "@/lib/format";
import { saveResult } from "@/lib/resultsStore";
import {
  WM_ITEMS,
  decodeScores,
  encodeScores,
  matchMotivationCareers,
  ranked,
  scoreWorkMotivation,
  type MotivationCareer,
  type ScaleScore,
} from "@/lib/scoring/workTests";
import { LikertRunner, ResultHeader, ScaleBar } from "./LikertRunner";

const INFO = Object.fromEntries(wm.motivators.map((m) => [m.id, m]));
const JZ_OPTIONS = [
  { value: 0, label: "Any amount of training" },
  { value: 2, label: "Little to some preparation (Job Zone 1–2)" },
  { value: 3, label: "Up to medium preparation (Job Zone 1–3)" },
  { value: 4, label: "Up to considerable preparation (Job Zone 1–4)" },
];

export function WorkMotivationTest() {
  const [scores, setScores] = useState<ScaleScore[] | null>(null);
  const [careers, setCareers] = useState<MotivationCareer[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [maxJz, setMaxJz] = useState(0);

  // shared result: #m=12-09-... (one pair of digits per motivator). The hash never reaches our server.
  useEffect(() => {
    void Promise.resolve().then(() => {
      const m = /^#m=([\d-]+)$/.exec(window.location.hash);
      const s = m ? decodeScores(m[1]!, wm.motivators) : null;
      if (s) setScores(s);
    });
  }, []);

  useEffect(() => {
    if (scores && !careers)
      fetch("/career-test-data.json")
        .then((r) => r.json() as Promise<MotivationCareer[]>)
        .then(setCareers, () => setLoadFailed(true));
  }, [scores, careers]);

  const matches = useMemo(
    () => (scores && careers ? matchMotivationCareers(scores, careers, { maxJobZone: maxJz || undefined }) : []),
    [scores, careers, maxJz],
  );

  function onFinish(a: Record<number, 1 | 2 | 3 | 4 | 5>) {
    const s = scoreWorkMotivation(a);
    setScores(s);
    window.history.replaceState(null, "", `#m=${encodeScores(s)}`);
    saveResult("motivation", { scores: s });
  }

  const order = scores ? ranked(scores) : [];
  const top = order.slice(0, 3);
  const flat = scores ? order[0]!.score === order[order.length - 1]!.score : false;
  return (
    <LikertRunner
      storageKey="ccf-work-motivation-v1"
      testName="Work Motivation Test"
      introTitle="24 statements · about 4 minutes"
      instructions={wm.instructions}
      question="How important is this to you in a job?"
      items={WM_ITEMS}
      scale={wm.scale}
      hasResult={scores !== null}
      onFinish={onFinish}
    >
      {scores && (
        <div className="flex flex-col gap-8">
          <ResultHeader
            id="wm-result"
            title={
              flat
                ? "Everything matters about the same to you"
                : `What drives you most: ${top.map((s) => s.name).join(", ")}`
            }
            text={
              flat
                ? "You rated every motivator the same, so the career list below is close to a list of all careers. Try the test again and compare the statements with each other."
                : `${INFO[top[0]!.id]!.about} Below are all eight motivators and careers that offer more of the ones you rated highest.`
            }
            onRetake={() => setScores(null)}
          />

          <section aria-label="Your eight motivator scores" className="grid gap-4 md:grid-cols-2">
            {order.map((s) => (
              <ScaleBar key={s.id} name={s.name} score={s.score} position={s.position} about={INFO[s.id]!.about} />
            ))}
          </section>
          <p className="m-0 -mt-4 text-small text-muted">
            Each motivator is the sum of 3 statements (3–15). Scores compare your answers with each other, not with
            other people.
          </p>

          <section aria-labelledby="wm-careers" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="wm-careers" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
                Careers that offer what you want
              </h2>
              <label className="flex w-full max-w-[420px] min-w-0 flex-col gap-1 text-small font-bold text-muted">
                Training I’m willing to do
                <select
                  value={maxJz}
                  onChange={(e) => setMaxJz(Number(e.target.value))}
                  className="h-11 w-full min-w-0 rounded-md border-[1.5px] border-field-border bg-white px-3 text-[16px] font-bold text-ink"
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
                You chose the lowest answer for every motivator, so there is nothing to match careers on. Try answering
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
                        Fit {Math.round(c.fit)}/100
                        {c.strong.length > 0 ? ` · strong on ${c.strong.join(", ")}` : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <p className="m-0 text-small text-muted">
              Fit compares each career with all careers that have a full page, giving most weight to what you rated
              highest. Data: O*NET 31.0 Work Context and Interests; pay from BLS OEWS May 2025 (“—” means BLS reports
              pay only for a broader group). A starting point, not career advice.
            </p>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <Link
              href="/work-style-test"
              className="flex flex-col gap-2 rounded-lg bg-primary p-6 text-white no-underline hover:bg-ink hover:text-white"
            >
              <span className="font-display text-[22px] font-bold">How do you like to work?</span>
              <span>See your strongest work styles and careers that rely on them.</span>
              <span className="font-extrabold">Take the Work Style Test →</span>
            </Link>
            <Link
              href="/career-test"
              className="flex flex-col gap-2 rounded-lg border-[1.5px] border-mist p-6 text-ink no-underline hover:border-primary hover:text-ink"
            >
              <span className="font-display text-[22px] font-bold">Add your interests</span>
              <span className="text-muted">
                The Free Career Test turns your interests into careers you can move into.
              </span>
              <span className="font-extrabold text-primary">Take the Free Career Test →</span>
            </Link>
          </section>
        </div>
      )}
    </LikertRunner>
  );
}
