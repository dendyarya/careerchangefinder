"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TESTS, decodeStyle, encodeStyle, itemsOf, scoreStyleTest } from "@/lib/scoring/styleTests";
import type { ScaleScore } from "@/lib/scoring/workTests";
import { LikertRunner, ResultHeader, ScaleBar } from "./LikertRunner";

const T = TESTS.satisfaction;
/** What to do when an area scores low (below the middle). */
const NEXT: Record<string, { text: string; href: string; cta: string }> = {
  work: {
    text: "When the work itself no longer fits, a new employer rarely fixes it. A career change might.",
    href: "/career-test",
    cta: "Find careers that match your interests",
  },
  pay: {
    text: "Check what your skills earn in other careers, and how to switch without taking a pay cut.",
    href: "/guides/how-to-change-careers-without-a-pay-cut",
    cta: "How to change careers without a pay cut",
  },
  growth: {
    text: "If you have stopped growing, see which careers your current skills already carry over to.",
    href: "/transferable-skills",
    cta: "Find careers that use your skills",
  },
  manager: {
    text: "A difficult manager is a reason to change jobs, not always careers. Be clear about why you want to leave.",
    href: "/guides/why-are-you-changing-careers",
    cta: "Why are you changing careers?",
  },
  coworkers: {
    text: "Problems with coworkers often stay with the workplace. A new team may be enough; weigh that before a career change.",
    href: "/guides/signs-its-time-to-change-careers",
    cta: "Signs it is time to change careers",
  },
  balance: {
    text: "If hours and stress are the problem, look for careers with the schedule and pace you want.",
    href: "/work-motivation-test",
    cta: "Take the Work Motivation Test",
  },
  security: {
    text: "If you worry about your job, look at careers with steadier demand and skills that transfer.",
    href: "/guides/best-careers-to-switch-to",
    cta: "Best careers to switch to",
  },
};
const JOB_SIDE = ["manager", "coworkers", "security"];

function verdict(scores: ScaleScore[]) {
  const pct = Math.round((100 * scores.reduce((s, x) => s + x.position, 0)) / scores.length);
  const low = scores.filter((s) => s.position < 0.5).sort((a, b) => a.position - b.position);
  const title =
    pct >= 67
      ? `You are mostly satisfied with your job (${pct}%)`
      : pct >= 45
        ? `You have mixed feelings about your job (${pct}%)`
        : `You are not satisfied with your job (${pct}%)`;
  let text: string;
  if (low.length === 0)
    text =
      "No area scored below the middle. If you are still thinking about a change, ask what you would be moving toward, not away from.";
  else if (low.some((s) => s.id === "work"))
    text =
      "The work itself is one of your low areas. That points to the career, not just this employer, so a career change may be worth exploring.";
  else if (low.every((s) => JOB_SIDE.includes(s.id)))
    text =
      "Your low areas are about this workplace rather than the work itself, so a new employer in the same career may solve them.";
  else
    text = `Your lowest ${low.length === 1 ? "area is" : "areas are"} ${low.map((s) => s.name.toLowerCase()).join(", ")}. See below for what to look at next.`;
  return { title, text, low };
}

export function JobSatisfactionTest() {
  const [scores, setScores] = useState<ScaleScore[] | null>(null);
  const about = Object.fromEntries(T.scales.map((s) => [s.id, s.about]));

  // shared result: #j=09-12-... (one pair of digits per area). The hash never reaches our server.
  useEffect(() => {
    void Promise.resolve().then(() => {
      const m = /^#j=([\d-]+)$/.exec(window.location.hash);
      const s = m ? decodeStyle("satisfaction", m[1]!) : null;
      if (s) setScores(s);
    });
  }, []);

  function onFinish(a: Record<number, 1 | 2 | 3 | 4 | 5>) {
    const s = scoreStyleTest("satisfaction", a);
    setScores(s);
    window.history.replaceState(null, "", `#j=${encodeStyle(s)}`);
  }

  const v = scores ? verdict(scores) : null;
  return (
    <LikertRunner
      storageKey="ccf-job-satisfaction-test-v1"
      testName={T.name}
      introTitle={`${T.items.length} statements · about 3 minutes`}
      instructions={T.instructions}
      question="How much do you agree?"
      items={itemsOf("satisfaction")}
      scale={T.scale}
      hasResult={scores !== null}
      onFinish={onFinish}
    >
      {scores && v && (
        <div className="flex flex-col gap-8">
          <ResultHeader id="j-result" title={v.title} text={v.text} onRetake={() => setScores(null)} />

          <section aria-label="Your 7 areas" className="grid gap-4 md:grid-cols-2">
            {scores.map((s) => (
              <ScaleBar key={s.id} name={s.name} score={s.score} position={s.position} about={about[s.id]!} />
            ))}
          </section>
          <p className="m-0 -mt-4 text-small text-muted">
            Each area is the sum of 3 statements (3–15); the overall percentage is the average of the seven areas.
            Higher means more satisfied.
          </p>

          <section aria-labelledby="j-next" className="flex flex-col gap-4">
            <h2 id="j-next" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
              {v.low.length ? "What to look at next" : "Next steps"}
            </h2>
            <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
              {(v.low.length ? v.low : scores.filter((s) => s.id === "work" || s.id === "growth")).map((s) => (
                <li key={s.id} className="flex flex-col gap-2 rounded-md border-[1.5px] border-mist px-4 py-3.5">
                  <strong>{s.name}</strong>
                  <span className="text-slate">{NEXT[s.id]!.text}</span>
                  <Link href={NEXT[s.id]!.href} className="font-extrabold">
                    {NEXT[s.id]!.cta} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-5 md:grid-cols-3">
            {[
              {
                href: "/personal-values-test",
                title: "Personal Values Test",
                text: "What matters most to you in life and work.",
              },
              {
                href: "/skills-assessment-test",
                title: "Skills Assessment Test",
                text: "Rate 25 O*NET skills and see careers that use them.",
              },
              { href: "/career-change/quiz", title: "Career Change Quiz", text: "Are you ready to change careers?" },
            ].map((o) => (
              <Link
                key={o.href}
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
