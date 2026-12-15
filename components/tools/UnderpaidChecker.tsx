"use client";

import Link from "next/link";
import { useState } from "react";
import { JobPicker } from "@/components/career-change/JobPicker";
import { ordinal, payPercentile, payVerdict, usd, type Percentiles, type PayVerdict } from "@/lib/tools/pay";

interface SalaryData {
  slug: string;
  title: string;
  group: string | null;
  fromPage: boolean;
  national: Percentiles;
  states: (Percentiles & { state: string; abbr: string })[];
}

const VERDICT: Record<PayVerdict, { title: string; text: string; cls: string }> = {
  low: {
    title: "You may be underpaid",
    text: "Your pay is below what 90% of workers in this job earn.",
    cls: "bg-[#FBEDEE] text-loss",
  },
  below: {
    title: "You are paid below the typical range",
    text: "More than three in four workers in this job earn more than you.",
    cls: "bg-[#FDF3E3] text-[#8a5300]",
  },
  typical: {
    title: "Your pay is in the typical range",
    text: "You are in the middle half of workers in this job (between the 25th and 75th percentiles).",
    cls: "bg-ice text-primary",
  },
  above: {
    title: "You are paid above the typical range",
    text: "You earn more than three in four workers in this job.",
    cls: "bg-[#E7F5EF] text-gain",
  },
  high: {
    title: "You are among the top earners",
    text: "You earn more than the highest published percentile for this job.",
    cls: "bg-[#E7F5EF] text-gain",
  },
};

const field =
  "h-[52px] w-full rounded-[12px] border-[1.5px] border-field-border bg-white px-4 text-body text-ink tabular";

function Scale({ p, pay }: { p: Percentiles; pay: number }) {
  const pts = (
    [
      ["10th", p.p10],
      ["25th", p.p25],
      ["Median", p.median],
      ["75th", p.p75],
      ["90th", p.p90],
    ] as [string, number | null | undefined][]
  ).filter((x): x is [string, number] => typeof x[1] === "number");
  const lo = Math.min(pts[0]![1], pay) * 0.9;
  const hi = Math.max(pts[pts.length - 1]![1], pay) * 1.05;
  const x = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  return (
    <div className="flex flex-col gap-2">
      <div className="relative mt-7 h-4 rounded-md bg-mist" aria-hidden="true">
        {p.p25 && p.p75 && (
          <div
            className="absolute top-0 h-full rounded-md bg-[#b9d3f2]"
            style={{ left: x(p.p25), width: `calc(${x(p.p75)} - ${x(p.p25)})` }}
          />
        )}
        {pts.map(([l, v]) => (
          <div key={l} className="absolute top-0 h-full w-0.5 bg-slate" style={{ left: x(v) }} />
        ))}
        <div className="absolute -top-7 -translate-x-1/2 text-center" style={{ left: x(pay) }}>
          <span className="block font-display text-small font-bold whitespace-nowrap text-primary">You</span>
          <span className="mx-auto block h-0 w-0 border-x-[6px] border-t-[8px] border-x-transparent border-t-primary" />
        </div>
      </div>
      <dl className="m-0 grid grid-cols-3 gap-x-3 gap-y-2 sm:grid-cols-5" aria-label="BLS pay percentiles for this job">
        {pts.map(([l, v]) => (
          <div key={l} className="flex flex-col">
            <dt className="text-small font-bold text-muted">{l === "Median" ? "Median" : `${l} percentile`}</dt>
            <dd className="m-0 font-display font-bold tabular">{usd(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function UnderpaidChecker() {
  const [data, setData] = useState<SalaryData | null>(null);
  const [error, setError] = useState("");
  const [state, setState] = useState("US");
  const [unit, setUnit] = useState<"year" | "hour">("year");
  const [pay, setPay] = useState("");

  function pick(h: { slug: string; title: string }) {
    setError("");
    setData(null);
    fetch(`/salary-data/${h.slug}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<SalaryData>) : Promise.reject(r.status)))
      .then(
        (d) => {
          setData(d);
          if (state !== "US" && !d.states.some((s) => s.abbr === state)) setState("US");
        },
        (e) =>
          setError(
            e === 404
              ? `BLS does not publish pay for ${h.title}, so we cannot compare. Try a related job title.`
              : "The pay data could not load. Check your connection and try again.",
          ),
      );
  }

  const area = data ? (state === "US" ? null : (data.states.find((s) => s.abbr === state) ?? null)) : null;
  const p: Percentiles | null = data ? (area ?? data.national) : null;
  const yearly = Number(pay) * (unit === "hour" ? 2080 : 1);
  const r = p && yearly > 0 ? payPercentile(yearly, p) : null;
  const v = r ? payVerdict(r) : null;
  const where = area ? area.state : "the U.S.";

  return (
    <section aria-label="Am I underpaid salary checker" className="flex max-w-[980px] flex-col gap-6">
      <div className="flex flex-col gap-5 rounded-lg border-[1.5px] border-mist bg-ice p-5 md:p-7">
        <JobPicker label="1. Your job" buttonLabel="Choose" placeholder="e.g. Registered nurse" onPick={pick} />
        {error && (
          <p role="alert" className="m-0 text-loss">
            {error}
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="up-state" className="font-display text-[22px] font-bold">
              2. Where you work
            </label>
            <select id="up-state" value={state} onChange={(e) => setState(e.target.value)} className={field}>
              <option value="US">Whole U.S.</option>
              {(data?.states ?? []).map((s) => (
                <option key={s.abbr} value={s.abbr}>
                  {s.state}
                </option>
              ))}
            </select>
            {!data && <span className="text-small text-muted">Choose your job first to see states with data.</span>}
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="up-pay" className="font-display text-[22px] font-bold">
              3. Your pay (before taxes)
            </label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <span
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                >
                  $
                </span>
                <input
                  id="up-pay"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={pay}
                  onChange={(e) => setPay(e.target.value)}
                  placeholder={unit === "year" ? "65000" : "31.25"}
                  className={`${field} pl-8`}
                />
              </div>
              <select
                aria-label="Pay period"
                value={unit}
                onChange={(e) => setUnit(e.target.value as "year" | "hour")}
                className="h-[52px] rounded-[12px] border-[1.5px] border-field-border bg-white px-3 text-body"
              >
                <option value="year">a year</option>
                <option value="hour">an hour</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div aria-live="polite">
        {data && p && r && v ? (
          <div className="flex flex-col gap-5 rounded-lg border-[1.5px] border-mist p-5 md:p-7">
            <div className={`rounded-md px-4 py-3 ${VERDICT[v].cls}`}>
              <h2 className="m-0 font-display text-[clamp(24px,3.4vw,32px)] font-bold">{VERDICT[v].title}</h2>
              <p className="m-0 mt-1">
                {"pct" in r ? `About the ${ordinal(r.pct)} percentile. ` : ""}
                {"below" in r
                  ? `Your pay is below the ${r.below}th percentile: at least ${100 - r.below}% of workers in this job earn more.`
                  : "above" in r
                    ? `Your pay is above the ${r.above}th percentile, the highest figure BLS publishes for this job here.`
                    : VERDICT[v].text}
              </p>
            </div>
            <p className="m-0 text-slate">
              {usd(yearly)} a year{unit === "hour" ? ` (${usd(Number(pay), true)} an hour × 2,080 hours)` : ""} compared
              with <strong>{data.title}</strong> in {where}
              {data.group ? <> (BLS publishes pay for the broader group &ldquo;{data.group}&rdquo;)</> : null}. Median:{" "}
              <strong>{usd(p.median ?? 0)}</strong>.
            </p>
            <Scale p={p} pay={yearly} />
            <p className="m-0 text-small text-muted">
              BLS OEWS May 2025 annual wages for employees (not the self-employed). They include base pay, tips,
              commissions and production bonuses, but not overtime or year-end bonuses. Experience, employer, city and
              specialty all move pay within these ranges.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/careers/${data.slug}/salary`} className="font-extrabold">
                {data.title} pay by state →
              </Link>
              {data.fromPage ? (
                <Link href={`/career-change/from-${data.slug}`} className="font-extrabold">
                  Career changes from {data.title.toLowerCase()} →
                </Link>
              ) : (
                <Link href="/career-change/tool" className="font-extrabold">
                  Find careers that use your skills →
                </Link>
              )}
            </div>
          </div>
        ) : data && p && !r && Number(pay) > 0 ? (
          <p className="m-0 text-muted">
            BLS does not publish enough pay figures for this job in {where} to compare. Try the whole U.S.
          </p>
        ) : (
          <p className="m-0 text-muted">Choose your job and enter your pay to see how it compares.</p>
        )}
      </div>
    </section>
  );
}
