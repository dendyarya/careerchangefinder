"use client";

import { useEffect, useRef, useState } from "react";
import type { Likert, LikertAnswers } from "@/lib/scoring/workTests";

type Saved = { a: LikertAnswers; i: number };

function save(key: string, s: Saved) {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    /* private mode: progress is just not remembered */
  }
}
function load(key: string): Saved | null {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as Saved) : null;
  } catch {
    return null;
  }
}
function clear(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/**
 * Intro + one-statement-at-a-time runner for 1-5 answer tests. Shows `children` (the result) once
 * `hasResult` is true. Progress is kept in localStorage; answers never leave the browser.
 */
export function LikertRunner({
  storageKey,
  testName,
  introTitle,
  instructions,
  question,
  items,
  scale,
  hasResult,
  onFinish,
  children,
}: {
  storageKey: string;
  testName: string;
  introTitle: string;
  instructions: string;
  question: string;
  items: { id: number; text: string }[];
  scale: { value: number; label: string }[];
  hasResult: boolean;
  onFinish: (a: LikertAnswers) => void;
  children: React.ReactNode;
}) {
  const [phase, setPhase] = useState<"intro" | "test">("intro");
  const [answers, setAnswers] = useState<LikertAnswers>({});
  const [i, setI] = useState(0);
  const [resume, setResume] = useState<Saved | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // the short pause before the next statement: answers and Back/Next during it would act on the old statement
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
  const N = items.length;

  useEffect(() => {
    void Promise.resolve().then(() => {
      const saved = load(storageKey);
      if (saved && Object.keys(saved.a).length > 0) setResume(saved);
    });
  }, [storageKey]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [i, phase]);

  // a retake from the result screen clears the result; start again at the intro
  useEffect(() => {
    if (!hasResult) void Promise.resolve().then(() => setResume(load(storageKey)));
  }, [hasResult, storageKey]);

  function start(from?: Saved) {
    setAnswers(from?.a ?? {});
    setI(Math.min(from?.i ?? 0, N - 1));
    setPhase("test");
  }

  function finish(a: LikertAnswers) {
    clear(storageKey);
    setResume(null);
    setPhase("intro");
    onFinish(a);
  }

  function pick(v: Likert) {
    if (adv.current !== null) return;
    const item = items[i]!;
    const next = { ...answers, [item.id]: v };
    setAnswers(next);
    if (i < N - 1) {
      save(storageKey, { a: next, i: i + 1 });
      adv.current = window.setTimeout(() => {
        adv.current = null;
        setI(i + 1);
      }, 180);
    } else {
      finish(next);
    }
  }

  // answer with keys 1-5 anywhere on the page while a statement is shown (not while typing in a field)
  const pickRef = useRef<(v: number) => void>(() => {});
  useEffect(() => {
    pickRef.current = (v: number) => pick(v as Likert);
  });
  useEffect(() => {
    if (hasResult || phase !== "test") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      if (["1", "2", "3", "4", "5"].includes(e.key)) {
        e.preventDefault();
        pickRef.current(Number(e.key));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hasResult, phase]);

  if (hasResult) return <>{children}</>;

  if (phase === "intro") {
    return (
      <div className="flex max-w-[900px] flex-col gap-5 rounded-lg border-[1.5px] border-mist bg-ice p-6 shadow-md md:p-8">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="m-0 font-display text-[28px] font-bold outline-none focus-visible:shadow-none focus-visible:outline-none"
        >
          {introTitle}
        </h2>
        <p className="m-0 text-slate">{instructions}</p>
        <p className="m-0 text-small text-muted">
          No sign-up. Your answers stay in your browser and are never sent to us. Not a clinical or hiring test.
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
                onClick={() => start()}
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
  }

  const item = items[i]!;
  const chosen = answers[item.id];
  const pct = Math.round((i / N) * 100);
  const qid = `${storageKey}-q`;
  return (
    <div className="flex max-w-[900px] flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-small font-bold text-muted">
          <span>{testName}</span>
          <span>
            Statement {i + 1} of {N}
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
      <section
        aria-labelledby={qid}
        className="flex flex-col gap-6 rounded-lg border-[1.5px] border-mist bg-white p-6 shadow-md md:p-8"
      >
        <p className="m-0 text-muted">{question}</p>
        <h2
          id={qid}
          ref={headingRef}
          tabIndex={-1}
          className="m-0 font-display text-[clamp(28px,4vw,40px)] leading-tight font-bold outline-none focus-visible:shadow-none focus-visible:outline-none"
        >
          {item.text}
        </h2>
        <div role="radiogroup" aria-labelledby={qid} className="grid gap-2.5 md:grid-cols-5">
          {scale.map((s) => {
            const on = chosen === s.value;
            return (
              <button
                key={s.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pick(s.value as Likert)}
                className={`min-h-14 rounded-[14px] border-[1.5px] px-3 py-3 text-[16px] font-bold ${on ? "border-primary bg-primary text-white" : "border-field-border bg-white text-ink hover:border-primary"}`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        <div className="flex justify-between">
          <button
            type="button"
            disabled={i === 0}
            onClick={() => {
              stopAdvance();
              setI(i - 1);
            }}
            className="h-12 rounded-full px-4 font-extrabold text-ink disabled:opacity-40"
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
            className="h-12 rounded-full px-4 font-extrabold text-primary disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      </section>
      <p className="m-0 text-small text-muted">Tip: press 1–5 to answer. Your progress is saved in this browser.</p>
    </div>
  );
}

/** Result header with share + retake buttons, shared by both work tests. */
export function ResultHeader({
  id,
  title,
  text,
  onRetake,
}: {
  id: string;
  title: string;
  text: string;
  onRetake: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 rounded-xl bg-ink p-6 text-white md:p-9">
      <p className="m-0 text-small font-bold text-footer-muted">Your results · your answers stay in your browser</p>
      <h2
        id={id}
        ref={ref}
        tabIndex={-1}
        className="m-0 font-display text-[clamp(30px,4vw,44px)] leading-tight font-bold outline-none focus-visible:shadow-none focus-visible:outline-none"
      >
        {title}
      </h2>
      <p className="m-0 max-w-[760px] text-footer-text">{text}</p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true));
          }}
          className="h-12 rounded-full bg-white px-5 font-extrabold text-ink"
        >
          {copied ? "Link copied" : "Copy link to my results"}
        </button>
        <button
          type="button"
          onClick={() => {
            window.history.replaceState(null, "", window.location.pathname);
            onRetake();
          }}
          className="h-12 rounded-full border-[1.5px] border-footer-rule px-5 font-extrabold text-white"
        >
          Retake the test
        </button>
      </div>
    </section>
  );
}

/** One scored scale: name, score bar, one-line description. */
export function ScaleBar({
  name,
  score,
  position,
  about,
  max = 15,
}: {
  name: string;
  score: number;
  position: number;
  about: string;
  max?: number;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border-[1.5px] border-mist p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="m-0 text-h3">{name}</h3>
        <span className="font-display font-bold tabular">
          {score}/{max}
        </span>
      </div>
      <div className="relative h-3 rounded-[7px] bg-mist" aria-hidden="true">
        <div className="h-full rounded-[7px] bg-primary" style={{ width: `${Math.max(3, position * 100)}%` }} />
      </div>
      <p className="m-0 text-[17px] text-slate">{about}</p>
    </div>
  );
}
