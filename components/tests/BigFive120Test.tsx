"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import b5 from "@/data/tests/big-five-ipip120.json";
import { money } from "@/lib/format";
import { saveResult } from "@/lib/resultsStore";
import {
  ITEMS,
  decode120,
  encode120,
  score120,
  styleFacets,
  workStylesFrom,
  type Result120,
  type Scored,
} from "@/lib/scoring/bigFive120";
import { matchStyleCareers, STRONG, type StyleCareer } from "@/lib/scoring/workTests";
import { LikertRunner, ResultHeader } from "./LikertRunner";

const DOMAIN = Object.fromEntries(b5.domains.map((d) => [d.id, d]));
const FACET = Object.fromEntries(b5.facets.map((f) => [f.code, f]));
const BAND_LABEL = { low: "Low", average: "Average", high: "High" } as const;

function Bar({ s, big }: { s: Scored; big?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className={big ? "font-display text-[22px] font-bold" : "font-bold"}>{s.name}</span>
        <span className="shrink-0 font-display font-bold tabular">
          {s.pct}
          <span className="text-small font-normal text-muted">/100 · {BAND_LABEL[s.band]}</span>
        </span>
      </div>
      <div className={`relative rounded-[7px] bg-mist ${big ? "h-3.5" : "h-2.5"}`} aria-hidden="true">
        <div className="h-full rounded-[7px] bg-primary" style={{ width: `${Math.max(3, s.pct)}%` }} />
      </div>
    </div>
  );
}

const sideText = (code: string, s: Scored) => {
  const f = FACET[code] ?? DOMAIN[code];
  if (!f) return "";
  return s.band === "high"
    ? f.high
    : s.band === "low"
      ? f.low
      : `Somewhere in between: ${f.low.toLowerCase().replace(/\.$/, "")}, or ${f.high.charAt(0).toLowerCase()}${f.high.slice(1)}`;
};

export function BigFive120Test() {
  const [result, setResult] = useState<Result120 | null>(null);
  const [careers, setCareers] = useState<StyleCareer[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  // shared result: #f=12-15-... (30 facet sums). The hash never reaches our server.
  useEffect(() => {
    void Promise.resolve().then(() => {
      const m = /^#f=([\d-]+)$/.exec(window.location.hash);
      const r = m ? decode120(m[1]!) : null;
      if (r) setResult(r);
    });
  }, []);

  useEffect(() => {
    if (result && !careers)
      fetch("/work-style-data.json")
        .then((r) => r.json() as Promise<StyleCareer[]>)
        .then(setCareers, () => setLoadFailed(true));
  }, [result, careers]);

  const styles = useMemo(() => (result ? workStylesFrom(result) : []), [result]);
  const matches = useMemo(
    () => (careers && styles.length ? matchStyleCareers(styles, careers) : []),
    [styles, careers],
  );

  function onFinish(a: Record<number, 1 | 2 | 3 | 4 | 5>) {
    const r = score120(a);
    setResult(r);
    const code = encode120(r);
    window.history.replaceState(null, "", `#f=${code}`);
    saveResult("bigFive120", { code });
  }

  // most distinctive facets: furthest from the middle of the range
  const standouts = result
    ? [...result.facets].sort((x, y) => Math.abs(y.pct - 50) - Math.abs(x.pct - 50)).slice(0, 5)
    : [];
  const topDomain = result ? [...result.domains].sort((x, y) => Math.abs(y.pct - 50) - Math.abs(x.pct - 50))[0]! : null;
  const strongStyles = styles.filter((s) => s.score >= STRONG).sort((x, y) => y.position - x.position);

  return (
    <LikertRunner
      storageKey="ccf-big-five-120-v1"
      testName="In-Depth Big Five Personality Test"
      introTitle="120 statements · about 12 minutes"
      instructions={b5.instructions}
      question="How accurately does this describe you?"
      items={ITEMS}
      scale={b5.scale}
      hasResult={result !== null}
      onFinish={onFinish}
    >
      {result && topDomain && (
        <div className="flex flex-col gap-10">
          <ResultHeader
            id="b5x-result"
            title={`Your most distinctive trait: ${BAND_LABEL[topDomain.band].toLowerCase() === "average" ? "balanced" : BAND_LABEL[topDomain.band]} ${topDomain.name}`}
            text={`${sideText(topDomain.id, topDomain)} Below are your five broad traits, the 30 facets that make them up, and careers that rely on the work styles your answers point to.`}
            onRetake={() => setResult(null)}
          />

          <section aria-labelledby="b5x-domains" className="flex flex-col gap-5">
            <h2 id="b5x-domains" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
              Your five traits and 30 facets
            </h2>
            <div className="grid gap-5 lg:grid-cols-2">
              {result.domains.map((d) => (
                <details
                  key={d.id}
                  className="group rounded-lg border-[1.5px] border-mist p-5 open:border-primary"
                  open={d.id === topDomain.id}
                >
                  <summary className="flex cursor-pointer list-none flex-col gap-2 [&::-webkit-details-marker]:hidden">
                    <Bar s={d} big />
                    <span className="text-[17px] text-slate">{sideText(d.id, d)}</span>
                    <span className="text-small font-extrabold text-primary group-open:hidden">
                      Show the 6 facets ▾
                    </span>
                  </summary>
                  <ul className="m-0 mt-4 flex list-none flex-col gap-4 border-t-[1.5px] border-mist p-0 pt-4">
                    {result.facets
                      .filter((f) => f.id[0] === d.id)
                      .map((f) => (
                        <li key={f.id} className="flex flex-col gap-1">
                          <Bar s={f} />
                          <span className="text-[16px] text-muted">
                            {FACET[f.id]!.about} {sideText(f.id, f)}
                          </span>
                        </li>
                      ))}
                  </ul>
                </details>
              ))}
            </div>
            <p className="m-0 text-small text-muted">
              Scores run from 0 to 100 within the possible range of your answers (each facet has 4 statements, each
              trait 24). The inventory has no published population norms, so scores compare your answers with each
              other, not with other people.
            </p>
          </section>

          <section aria-labelledby="b5x-stand" className="flex flex-col gap-4">
            <h2 id="b5x-stand" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
              What stands out
            </h2>
            <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
              {standouts.map((f) => (
                <li key={f.id} className="rounded-md bg-ice px-4 py-3.5">
                  <strong>
                    {BAND_LABEL[f.band]} {f.name}
                  </strong>{" "}
                  <span className="text-muted">({DOMAIN[f.id[0]!]!.name})</span>
                  <span className="mt-1 block text-[17px] text-slate">{sideText(f.id, f)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="b5x-careers" className="flex flex-col gap-4">
            <h2 id="b5x-careers" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
              Careers that fit your personality
            </h2>
            <p className="m-0 max-w-[860px] text-slate">
              {strongStyles.length > 0 ? (
                <>
                  Your facets point to these work styles: {strongStyles.map((s) => s.name).join(", ")}. These careers
                  list them among the five work styles that matter most, according to O*NET.
                </>
              ) : (
                <>Your facets do not point strongly to any one work style, so career links are limited.</>
              )}
            </p>
            {loadFailed ? (
              <p className="m-0 text-muted">
                The career list could not load. Check your connection and reload the page.
              </p>
            ) : careers === null ? (
              <p className="m-0 text-muted">Loading careers…</p>
            ) : matches.length === 0 ? (
              <p className="m-0 text-muted">
                No careers stand out from your personality alone. The <Link href="/career-test">Free Career Test</Link>{" "}
                matches careers to your interests instead.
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
                      <span className="text-small text-muted">Relies on your {c.shared.join(", ")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <details className="text-small text-muted">
              <summary className="cursor-pointer font-bold">How facets turn into work styles</summary>
              <ul className="m-0 mt-2 pl-5">
                {styles.map((s) => (
                  <li key={s.id}>
                    {s.name}: {styleFacets(s.name).join(" + ")} ({s.score}/15)
                  </li>
                ))}
              </ul>
              <p className="m-0 mt-2">
                Our own mapping from IPIP facets to O*NET 31.0 Work Styles. Careers: the five most important Work Styles
                per career (O*NET 31.0). Pay: BLS OEWS May 2025 national median. A starting point, not career advice.
              </p>
            </details>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <Link
              href="/career-profile"
              className="flex flex-col gap-2 rounded-lg bg-primary p-6 text-white no-underline hover:bg-ink hover:text-white"
            >
              <span className="font-display text-[22px] font-bold">See your full Career Profile</span>
              <span>Combine this result with your interests and motivations for one ranked list of careers.</span>
              <span className="font-extrabold">Open my Career Profile →</span>
            </Link>
            <Link
              href="/career-test"
              className="flex flex-col gap-2 rounded-lg border-[1.5px] border-mist p-6 text-ink no-underline hover:border-primary hover:text-ink"
            >
              <span className="font-display text-[22px] font-bold">Add your interests</span>
              <span className="text-muted">
                Personality shows how you work. Interests show what you enjoy working on.
              </span>
              <span className="font-extrabold text-primary">Take the Free Career Test →</span>
            </Link>
          </section>
        </div>
      )}
    </LikertRunner>
  );
}
