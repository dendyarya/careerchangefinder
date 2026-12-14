"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { money } from "@/lib/format";
import { featureLabel, scaleValue, type StyleTestCareer } from "@/lib/scoring/styleTests";
import { decodeApt, encodeApt, scoreApt, type AptTest } from "@/lib/scoring/aptitude";
import { ResultHeader } from "./LikertRunner";

const LETTERS = "ABCDE";
const OTHERS: { slug: string; name: string; text: string }[] = [
  {
    slug: "reasoning-test",
    name: "General Reasoning Test",
    text: "Number series, figures, words and logic in one test.",
  },
  { slug: "numerical-reasoning-test", name: "Numerical Reasoning Test", text: "Percentages, ratios and tables." },
  { slug: "verbal-reasoning-test", name: "Verbal Reasoning Test", text: "True, false or cannot say?" },
  { slug: "logical-reasoning-test", name: "Logical Reasoning Test", text: "Ordering puzzles and syllogisms." },
  { slug: "abstract-reasoning-test", name: "Abstract Reasoning Test", text: "Figure patterns, no words needed." },
  { slug: "number-series-test", name: "Number Series Test", text: "What number comes next?" },
  { slug: "spatial-reasoning-test", name: "Spatial Reasoning Test", text: "Rotate shapes in your mind." },
  { slug: "diagrammatic-reasoning-test", name: "Diagrammatic Reasoning Test", text: "Follow a process of symbols." },
  { slug: "mechanical-reasoning-test", name: "Mechanical Reasoning Test", text: "Gears, levers and pulleys." },
  { slug: "error-checking-test", name: "Error Checking Test", text: "Spot differences fast." },
  { slug: "critical-thinking-test", name: "Critical Thinking Test", text: "Assumptions and arguments." },
  { slug: "situational-judgement-test", name: "Situational Judgement Test", text: "Handle workplace situations." },
];

interface Saved {
  a: Record<number, number>;
  i: number;
  secs: number;
}
function load(key: string): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(key) ?? "null") as Saved | null;
    return s && typeof s === "object" && s.a ? s : null;
  } catch {
    return null;
  }
}
function save(key: string, s: Saved) {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    /* storage blocked: the test still works, it just cannot resume */
  }
}
function clear(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
const svgUri = (s: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** An inline SVG figure at `scale` times its own size, never wider than its container. */
function Figure({
  svg,
  alt,
  scale = 1.4,
  className,
}: {
  svg: string;
  alt: string;
  scale?: number;
  className?: string;
}) {
  const w = Number(/width="(\d+(?:\.\d+)?)"/.exec(svg)?.[1] ?? 0);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- inline SVG data, nothing to optimize
    <img
      src={svgUri(svg)}
      alt={alt}
      width={w ? Math.round(w * scale) : undefined}
      className={className ?? "h-auto max-w-full"}
    />
  );
}

function QuestionBody({ test, q }: { test: AptTest; q: AptTest["questions"][number] }) {
  return (
    <>
      {q.passage && (
        <blockquote className="m-0 rounded-md border-l-4 border-primary bg-ice px-4 py-3 text-slate">
          {q.passage}
        </blockquote>
      )}
      {q.table && (
        <div className="max-w-full overflow-x-auto">
          <table className={`border-collapse text-left ${q.mono ? "font-mono" : ""}`}>
            <caption className="pb-2 text-left text-small text-muted">{q.table.caption}</caption>
            <thead>
              <tr>
                {q.table.head.map((h) => (
                  <th key={h} scope="col" className="border-b-[1.5px] border-mist px-3 py-1.5 text-small">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.table.rows.map((r, k) => (
                <tr key={k}>
                  {r.map((c, j) => (
                    <td key={j} className="border-b border-mist px-3 py-1.5 tabular">
                      {typeof c === "number" ? c.toLocaleString("en-US") : c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {q.figure && <Figure svg={q.figure} alt={`Figure for question ${q.id} of the ${test.name}`} />}
      {q.note && <p className="m-0 text-small text-slate">{q.note}</p>}
    </>
  );
}

export function AptitudeTest({ test, hashKey = "a" }: { test: AptTest; hashKey?: string }) {
  const key = `ccf-apt-${test.slug}-v1`;
  const N = test.questions.length;
  const [phase, setPhase] = useState<"intro" | "test" | "result">("intro");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [i, setI] = useState(0);
  const [secs, setSecs] = useState(0);
  const [resume, setResume] = useState<Saved | null>(null);
  const [careers, setCareers] = useState<StyleTestCareer[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const headRef = useRef<HTMLHeadingElement>(null);
  // the short pause before the next question: answers and Back/Next during it would act on the old question
  const adv = useRef<number | null>(null);
  const stopAdvance = () => {
    if (adv.current !== null) window.clearTimeout(adv.current);
    adv.current = null;
  };
  useEffect(
    () => () => {
      if (adv.current !== null) window.clearTimeout(adv.current);
    },
    [],
  );

  // shared result: #a=<one character per question: option 0-4 or x>.<seconds>
  useEffect(() => {
    void Promise.resolve().then(() => {
      const m = new RegExp(`^#${hashKey}=([0-4x]+)\\.(\\d{1,5})$`).exec(window.location.hash);
      const d = m ? decodeApt(test, m[1]!) : null;
      if (d && m) {
        setAnswers(d);
        setSecs(Number(m[2]));
        setPhase("result");
        return;
      }
      const s = load(key);
      if (s && Object.keys(s.a).length > 0) setResume(s);
    });
  }, [key, test, hashKey]);

  // timer while answering
  useEffect(() => {
    if (phase !== "test") return;
    const t = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  useEffect(() => {
    headRef.current?.focus();
  }, [i, phase]);

  useEffect(() => {
    if (phase === "result" && !careers && !loadFailed)
      fetch("/style-tests-data.json")
        .then((r) => r.json() as Promise<StyleTestCareer[]>)
        .then(setCareers, () => setLoadFailed(true));
  }, [phase, careers, loadFailed]);

  function start(from?: Saved) {
    stopAdvance();
    setAnswers(from?.a ?? {});
    setI(Math.min(from?.i ?? 0, N - 1));
    setSecs(from?.secs ?? 0);
    setPhase("test");
  }
  function finish(a: Record<number, number>) {
    stopAdvance();
    clear(key);
    setResume(null);
    setPhase("result");
    window.history.replaceState(null, "", `#${hashKey}=${encodeApt(test, a)}.${Math.min(secs, 99999)}`);
    window.scrollTo({ top: 0 });
  }
  function pick(v: number) {
    if (adv.current !== null) return;
    const q = test.questions[i]!;
    const next = { ...answers, [q.id]: v };
    setAnswers(next);
    if (i < N - 1) {
      save(key, { a: next, i: i + 1, secs });
      adv.current = window.setTimeout(() => {
        adv.current = null;
        setI(i + 1);
      }, 220);
    } else finish(next);
  }

  // keys 1-5 or A-E answer the current question
  const pickRef = useRef<(v: number) => void>(() => {});
  useEffect(() => {
    pickRef.current = pick;
  });
  useEffect(() => {
    if (phase !== "test") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      const k = e.key.toUpperCase();
      const v = "12345".includes(k) && k !== "" ? Number(k) - 1 : LETTERS.indexOf(k);
      if (v >= 0 && k.length === 1) {
        e.preventDefault();
        pickRef.current(v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const result = useMemo(() => (phase === "result" ? scoreApt(test, answers) : null), [phase, test, answers]);
  const top = useMemo(() => {
    if (!careers) return [];
    return careers
      .map((c) => ({ c, v: scaleValue(test.features, c) }))
      .filter((x): x is { c: StyleTestCareer; v: number } => x.v != null)
      .sort((a, b) => b.v - a.v || (b.c.median ?? 0) - (a.c.median ?? 0))
      .slice(0, 8);
  }, [careers, test.features]);

  if (phase === "intro")
    return (
      <div className="flex max-w-[900px] flex-col gap-5 rounded-lg border-[1.5px] border-mist bg-ice p-6 shadow-md md:p-8">
        <h2
          ref={headRef}
          tabIndex={-1}
          className="m-0 font-display text-[28px] font-bold outline-none focus-visible:shadow-none focus-visible:outline-none"
        >
          {N} questions · about {test.minutes} minutes
        </h2>
        <p className="m-0 text-slate">
          {test.about} Choose one answer for each question; you can go back and change it. A timer shows how long you
          take, but there is no time limit.
        </p>
        <p className="m-0 text-small text-muted">
          No sign-up. Your answers stay in your browser. A free practice test, not a validated or official assessment,
          and not an IQ test.
        </p>
        <div className="flex flex-wrap gap-3">
          {resume ? (
            <>
              <button
                type="button"
                onClick={() => start(resume)}
                className="h-[52px] rounded-full bg-primary px-6 text-ui font-extrabold text-white hover:bg-ink"
              >
                Continue where I left off ({Object.keys(resume.a).length}/{N})
              </button>
              <button
                type="button"
                onClick={() => {
                  clear(key);
                  setResume(null);
                  start();
                }}
                className="h-[52px] rounded-full border-[1.5px] border-field-border bg-white px-6 text-ui font-extrabold text-ink"
              >
                Start over
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => start()}
              className="h-[52px] rounded-full bg-primary px-6 text-ui font-extrabold text-white hover:bg-ink"
            >
              Start the test
            </button>
          )}
        </div>
      </div>
    );

  if (phase === "test") {
    const q = test.questions[i]!;
    const chosen = answers[q.id];
    const pct = Math.round((i / N) * 100);
    const qid = `${test.slug}-q`;
    return (
      <div className="flex max-w-[900px] flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-small font-bold text-muted">
            <span>
              Question {i + 1} of {N}
            </span>
            <span className="tabular" aria-label={`Time ${mmss(secs)}`}>
              ⏱ {mmss(secs)}
            </span>
          </div>
          <div
            className="h-2.5 overflow-hidden rounded-md bg-mist"
            role="progressbar"
            aria-label="Progress"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-md bg-accent transition-[width]" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <section className="flex flex-col gap-4 rounded-lg border-[1.5px] border-mist p-5 md:p-7">
          <QuestionBody test={test} q={q} />
          <h2
            id={qid}
            ref={headRef}
            tabIndex={-1}
            className="m-0 font-display text-[clamp(20px,2.6vw,26px)] leading-snug font-bold outline-none focus-visible:shadow-none"
          >
            {q.q}
          </h2>
          <div
            role="radiogroup"
            aria-labelledby={qid}
            className={
              q.optionFigures ? "grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5" : "grid gap-2.5 md:grid-cols-2"
            }
          >
            {q.options.map((o, k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={chosen === k}
                aria-label={q.optionFigures ? `Option ${LETTERS[k]}` : undefined}
                onClick={() => pick(k)}
                className={`flex min-h-[52px] items-center gap-3 rounded-md border-[1.5px] px-4 py-2.5 text-left text-ui ${
                  chosen === k
                    ? "border-primary bg-ice font-extrabold"
                    : "border-field-border bg-white hover:border-primary"
                }`}
              >
                <span className="shrink-0 font-display font-bold text-muted">{LETTERS[k]}</span>
                {q.optionFigures ? (
                  <Figure svg={o} alt="" scale={1.2} className="h-auto max-w-full" />
                ) : (
                  <span>{o}</span>
                )}
              </button>
            ))}
          </div>
          <p className="m-0 text-small text-muted">Tip: press A–E or 1–5 to answer.</p>
        </section>
        <div className="flex justify-between">
          <button
            type="button"
            disabled={i === 0}
            onClick={() => {
              stopAdvance();
              setI(i - 1);
            }}
            className="h-12 rounded-full border-[1.5px] border-field-border px-5 font-extrabold disabled:opacity-40"
          >
            ← Back
          </button>
          <button
            type="button"
            disabled={chosen === undefined}
            onClick={() => {
              stopAdvance();
              if (i < N - 1) setI(i + 1);
              else finish(answers);
            }}
            className="h-12 rounded-full bg-primary px-5 font-extrabold text-white disabled:opacity-40"
          >
            {i < N - 1 ? "Next →" : "See my score"}
          </button>
        </div>
      </div>
    );
  }

  if (!result) return null;
  const pct = Math.round((100 * result.correct) / N);
  const band =
    pct >= 80
      ? "A strong result on this practice test."
      : pct >= 50
        ? "A solid result. Review the questions you missed to see the patterns."
        : "Keep practicing: read the explanations below, then try again in a day or two.";
  const at = OTHERS.findIndex((o) => o.slug === test.slug);
  const others = [1, 2, 3].map((d) => OTHERS[(at + d + OTHERS.length) % OTHERS.length]!);
  return (
    <div className="flex flex-col gap-8">
      <ResultHeader
        id={`${hashKey}-result`}
        title={`You scored ${result.correct} of ${N} (${pct}%)`}
        text={`${band} Time: ${mmss(secs)}. This practice test has no norms, so your score is a raw score, not an IQ or a percentile.`}
        onRetake={() => {
          clear(key);
          setAnswers({});
          setI(0);
          setSecs(0);
          setResume(null);
          setPhase("intro");
        }}
      />

      <section aria-labelledby={`${hashKey}-review`} className="flex flex-col gap-4">
        <h2 id={`${hashKey}-review`} className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
          Answers and explanations
        </h2>
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {test.questions.map((q) => {
            const mine = answers[q.id];
            const ok = mine === q.answer;
            const show = (k: number | undefined) =>
              k === undefined
                ? "No answer"
                : q.optionFigures
                  ? `Option ${LETTERS[k]}`
                  : `${LETTERS[k]}. ${q.options[k]}`;
            return (
              <li
                key={q.id}
                className={`flex flex-col gap-2 rounded-md border-[1.5px] p-4 ${ok ? "border-mist" : "border-[#d9480f]/40"}`}
              >
                <details>
                  <summary className="cursor-pointer">
                    <span className={`mr-2 font-extrabold ${ok ? "text-[#1b7f3b]" : "text-[#b23c0c]"}`}>
                      {ok ? "✓ Correct" : "✗ Wrong"}
                    </span>
                    <span className="font-bold">
                      {q.id}. {q.q.length > 110 ? `${q.q.slice(0, 107)}…` : q.q}
                    </span>
                  </summary>
                  <div className="mt-3 flex flex-col gap-3">
                    <QuestionBody test={test} q={q} />
                    {q.q.length > 110 && <p className="m-0 font-bold">{q.q}</p>}
                    {q.optionFigures && (
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {q.options.map((o, k) => (
                          <figure key={k} className="m-0 flex flex-col items-center gap-1">
                            <Figure svg={o} alt={`Option ${LETTERS[k]}`} scale={1} className="h-auto max-w-full" />
                            <figcaption className="text-small font-bold">{LETTERS[k]}</figcaption>
                          </figure>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
                <p className="m-0 text-small">
                  Your answer: {show(mine)}
                  {!ok && <> · Correct: {show(q.answer)}</>}
                </p>
                <p className="m-0 text-small text-slate">{q.explain}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby={`${hashKey}-careers`} className="flex flex-col gap-4">
        <h2 id={`${hashKey}-careers`} className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
          Careers that use these skills most
        </h2>
        {loadFailed ? (
          <p className="m-0 text-muted">The career list could not load. Check your connection and reload the page.</p>
        ) : !careers ? (
          <p className="m-0 text-muted">Loading careers…</p>
        ) : (
          <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
            {top.map(({ c }) => (
              <li key={c.slug}>
                <Link
                  href={`/careers/${c.slug}`}
                  className="flex justify-between gap-3 rounded-md border-[1.5px] border-mist px-4 py-3.5 font-bold text-ink no-underline hover:border-primary"
                >
                  <span>{c.title}</span>
                  <span className="shrink-0 font-display text-muted tabular">{money(c.median)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="m-0 text-small text-muted">
          Based on {test.features.map(featureLabel).join(", ")}, as percentiles across the 875 careers with a full page
          (O*NET 31.0). The list is the same for every score: it shows where this kind of thinking is used most. Pay:
          BLS OEWS May 2025.
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {others.map((o) => (
          <Link
            key={o.slug}
            href={`/${o.slug}`}
            className="flex flex-col gap-2 rounded-lg border-[1.5px] border-mist p-6 text-ink no-underline hover:border-primary hover:text-ink"
          >
            <span className="font-display text-[20px] font-bold">{o.name}</span>
            <span className="text-muted">{o.text}</span>
            <span className="font-extrabold text-primary">Take the test →</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
