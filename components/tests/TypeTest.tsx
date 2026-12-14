"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { money } from "@/lib/format";
import { featureLabel, type StyleTestCareer } from "@/lib/scoring/styleTests";
import {
  TYPE_TEST as T,
  decodeType,
  encodeType,
  matchTypeTest,
  scoreTypeTest,
  typeCode,
  typeItems,
  type DimScore,
} from "@/lib/scoring/typeTest";
import { LikertRunner, ResultHeader } from "./LikertRunner";

const JZ_OPTIONS = [
  { value: 0, label: "Any amount of training" },
  { value: 2, label: "Little to some preparation (Job Zone 1–2)" },
  { value: 3, label: "Up to medium preparation (Job Zone 1–3)" },
  { value: 4, label: "Up to considerable preparation (Job Zone 1–4)" },
];
const OTHERS = [
  {
    href: "/disc-personality-test",
    title: "DISC Personality Test",
    text: "Dominance, Influence, Steadiness or Conscientiousness?",
  },
  { href: "/enneagram-test", title: "Enneagram Test", text: "Which of the nine types sounds most like you?" },
  {
    href: "/in-depth-personality-test",
    title: "In-Depth Big Five Test",
    text: "The research-backed model: 5 traits and 30 facets.",
  },
];
/** One preference pair as a two-sided bar. */
function PairBar({ d }: { d: DimScore }) {
  const dim = T.dims.find((x) => x.id === d.id)!;
  const aPct = Math.round(d.a * 100);
  return (
    <div className="flex flex-col gap-2 rounded-lg border-[1.5px] border-mist p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="m-0 text-h3">
          {d.side.name} ({d.side.letter}){d.borderline ? " · borderline" : ""}
        </h3>
        <span className="font-display font-bold tabular">{d.pct}%</span>
      </div>
      <div className="flex justify-between text-small font-bold text-muted">
        <span>
          {dim.a.letter} {aPct}%
        </span>
        <span>
          {100 - aPct}% {dim.b.letter}
        </span>
      </div>
      <div className="relative flex h-3 overflow-hidden rounded-[7px] bg-mist" aria-hidden="true">
        <div
          className={d.side.letter === dim.a.letter ? "h-full bg-primary" : "h-full bg-mist"}
          style={{ width: `${aPct}%` }}
        />
        <div className={d.side.letter === dim.b.letter ? "h-full flex-1 bg-primary" : "h-full flex-1 bg-mist"} />
        <div className="absolute top-0 left-1/2 h-full w-0.5 bg-white" />
      </div>
      <p className="m-0 text-[17px] text-slate">{d.side.about}</p>
      <p className="m-0 text-small text-muted">
        Other side, {d.other.name}: {d.other.about.charAt(0).toLowerCase() + d.other.about.slice(1)}
      </p>
    </div>
  );
}

export function TypeTest() {
  const [dims, setDims] = useState<DimScore[] | null>(null);
  const [careers, setCareers] = useState<StyleTestCareer[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [maxJz, setMaxJz] = useState(0);

  // shared result: #t=24-30-18-27 (one pair of digits per preference pair). The hash never reaches our server.
  useEffect(() => {
    void Promise.resolve().then(() => {
      const m = /^#t=([\d-]+)$/.exec(window.location.hash);
      const d = m ? decodeType(m[1]!) : null;
      if (d) setDims(d);
    });
  }, []);

  useEffect(() => {
    if (dims && !careers)
      fetch("/style-tests-data.json")
        .then((r) => r.json() as Promise<StyleTestCareer[]>)
        .then(setCareers, () => setLoadFailed(true));
  }, [dims, careers]);

  const matches = useMemo(
    () => (dims && careers ? matchTypeTest(dims, careers, { maxJobZone: maxJz || undefined }) : []),
    [dims, careers, maxJz],
  );

  function onFinish(a: Record<number, 1 | 2 | 3 | 4 | 5>) {
    const d = scoreTypeTest(a);
    setDims(d);
    window.history.replaceState(null, "", `#t=${encodeType(d)}`);
  }

  const code = dims ? typeCode(dims) : "";
  const fuzzy = dims?.filter((d) => d.borderline) ?? [];
  const allFlat = dims?.every((d) => d.a === 0.5) ?? false;
  return (
    <LikertRunner
      storageKey="ccf-16-types-v1"
      testName={T.name}
      introTitle={`${T.items.length} statements · about 5 minutes`}
      instructions={T.instructions}
      question="How well does this describe you?"
      items={typeItems()}
      scale={T.scale}
      hasResult={dims !== null}
      onFinish={onFinish}
    >
      {dims && (
        <div className="flex flex-col gap-8">
          <ResultHeader
            id="t-result"
            title={`Your type: ${code}`}
            text={`${dims.map((d) => d.side.name).join(", ")}. ${
              fuzzy.length
                ? `Your ${fuzzy.map((d) => `${d.side.letter}/${d.other.letter}`).join(" and ")} result is close to the middle, so the other letter may fit you just as well. `
                : ""
            }Below is how strongly you lean on each pair, and careers that suit your preferences, according to O*NET.`}
            onRetake={() => setDims(null)}
          />

          <section aria-label="Your four preference pairs" className="grid gap-4 md:grid-cols-2">
            {dims.map((d) => (
              <PairBar key={d.id} d={d} />
            ))}
          </section>
          <p className="m-0 -mt-4 text-small text-muted">
            Each pair is scored from 8 statements, 4 toward each side. The percentage shows how far you lean to one
            side; it is not a measure of ability. A result near 50% means you use both sides.
          </p>

          <section aria-labelledby="t-careers" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="t-careers" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
                Careers that suit {code}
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
            ) : allFlat ? (
              <p className="m-0 text-muted">
                You landed exactly in the middle of every pair, so there is no preference to match careers on. Try
                answering with your first reaction.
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
                {T.dims
                  .flatMap((d) => [d.a, d.b])
                  .map((s) => (
                    <li key={s.letter}>
                      {s.name} ({s.letter}): {s.features.map(featureLabel).join(", ")}
                    </li>
                  ))}
              </ul>
              <p className="m-0 mt-2">
                Each element is a percentile across the 875 careers with a full page (O*NET 31.0). Only the side you
                lean toward counts, and clear preferences count more than borderline ones. Pay: BLS OEWS May 2025
                national median. A starting point, not career advice.
              </p>
            </details>
          </section>

          <section className="grid gap-5 md:grid-cols-3">
            {OTHERS.map((o) => (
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
