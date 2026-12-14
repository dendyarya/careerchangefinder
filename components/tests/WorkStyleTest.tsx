"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ws from "@/data/tests/work-style-test.json";
import { money } from "@/lib/format";
import { saveResult } from "@/lib/resultsStore";
import {
  STRONG,
  WS_ITEMS,
  decodeScores,
  encodeScores,
  matchStyleCareers,
  ranked,
  scoreWorkStyles,
  type ScaleScore,
  type StyleCareer,
} from "@/lib/scoring/workTests";
import { LikertRunner, ResultHeader, ScaleBar } from "./LikertRunner";

const ABOUT = Object.fromEntries(ws.styles.map((s) => [s.id, s.about]));

export function WorkStyleTest() {
  const [scores, setScores] = useState<ScaleScore[] | null>(null);
  const [careers, setCareers] = useState<StyleCareer[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  // shared result: #w=08-12-... (one pair of digits per style). The hash never reaches our server.
  useEffect(() => {
    void Promise.resolve().then(() => {
      const m = /^#w=([\d-]+)$/.exec(window.location.hash);
      const s = m ? decodeScores(m[1]!, ws.styles) : null;
      if (s) setScores(s);
    });
  }, []);

  useEffect(() => {
    if (scores && !careers)
      fetch("/work-style-data.json")
        .then((r) => r.json() as Promise<StyleCareer[]>)
        .then(setCareers, () => setLoadFailed(true));
  }, [scores, careers]);

  const matches = useMemo(() => (scores && careers ? matchStyleCareers(scores, careers) : []), [scores, careers]);

  function onFinish(a: Record<number, 1 | 2 | 3 | 4 | 5>) {
    const s = scoreWorkStyles(a);
    setScores(s);
    window.history.replaceState(null, "", `#w=${encodeScores(s)}`);
    saveResult("workStyles", { scores: s });
  }

  const order = scores ? ranked(scores) : [];
  const top = order.slice(0, 3);
  return (
    <LikertRunner
      storageKey="ccf-work-style-v1"
      testName="Work Style Test"
      introTitle="30 statements · about 5 minutes"
      instructions={ws.instructions}
      question="How well does this describe you?"
      items={WS_ITEMS}
      scale={ws.scale}
      hasResult={scores !== null}
      onFinish={onFinish}
    >
      {scores && (
        <div className="flex flex-col gap-8">
          <ResultHeader
            id="ws-result"
            title={`Your top work styles: ${top.map((s) => s.name).join(", ")}`}
            text={`${ABOUT[top[0]!.id]} Below are all ten styles and careers where your strongest styles are among the five that matter most, according to O*NET.`}
            onRetake={() => {
              setScores(null);
            }}
          />

          <section aria-label="Your ten work style scores" className="grid gap-4 md:grid-cols-2">
            {order.map((s) => (
              <ScaleBar key={s.id} name={s.name} score={s.score} position={s.position} about={ABOUT[s.id]!} />
            ))}
          </section>
          <p className="m-0 -mt-4 text-small text-muted">
            Each style is the sum of 3 statements (3–15). Scores compare your answers with each other, not with other
            people.
          </p>

          <section aria-labelledby="ws-careers" className="flex flex-col gap-4">
            <h2 id="ws-careers" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
              Careers that fit how you work
            </h2>
            {loadFailed ? (
              <p className="m-0 text-muted">
                The career list could not load. Check your connection and reload the page.
              </p>
            ) : careers === null ? (
              <p className="m-0 text-muted">Loading careers…</p>
            ) : matches.length === 0 ? (
              <p className="m-0 text-muted">
                None of your styles scored {STRONG} or higher, so we can’t point to careers that rely on them. The{" "}
                <Link href="/career-test">Free Career Test</Link> matches careers to your interests instead.
              </p>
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
                      <span className="text-small text-muted">Uses your {c.shared.join(", ")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <p className="m-0 text-small text-muted">
              Careers: O*NET 31.0 Work Styles (the five most important per career). Pay: BLS OEWS May 2025 national
              median; “—” means BLS reports pay only for a broader group. A starting point, not career advice.
            </p>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <Link
              href="/work-motivation-test"
              className="flex flex-col gap-2 rounded-lg bg-primary p-6 text-white no-underline hover:bg-ink hover:text-white"
            >
              <span className="font-display text-[22px] font-bold">What drives you?</span>
              <span>Find out which rewards matter most to you at work, and careers that offer them.</span>
              <span className="font-extrabold">Take the Work Motivation Test →</span>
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
