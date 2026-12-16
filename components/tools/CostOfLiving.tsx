"use client";

import Link from "next/link";
import { useState } from "react";
import { JobPicker } from "@/components/career-change/JobPicker";
import { equivalentSalary, usd } from "@/lib/tools/pay";

export interface RppState {
  state: string;
  abbr: string;
  all: number;
  goods: number;
  housing: number;
  utilities: number;
  other: number;
}
interface StatePay {
  state: string;
  abbr: string;
  median: number | null;
}
interface JobPay {
  slug: string;
  title: string;
  group: string | null;
  national: { median: number | null };
  states: StatePay[];
}

const field =
  "h-[52px] w-full rounded-[12px] border-[1.5px] border-field-border bg-white px-4 text-body text-ink tabular";
const pctDiff = (a: number, b: number) => ((b - a) / a) * 100;
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1)}%`;

function StateSelect({
  id,
  label,
  value,
  onChange,
  states,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  states: RppState[];
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-small font-bold">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={field}>
        {states.map((s) => (
          <option key={s.abbr} value={s.abbr}>
            {s.state}
          </option>
        ))}
      </select>
    </div>
  );
}

export function CostOfLiving({ states, year }: { states: RppState[]; year: number }) {
  const [salary, setSalary] = useState("70000");
  const [from, setFrom] = useState("TX");
  const [to, setTo] = useState("CA");
  const [job, setJob] = useState<JobPay | null>(null);
  const [jobError, setJobError] = useState("");
  const a = states.find((s) => s.abbr === from)!;
  const b = states.find((s) => s.abbr === to)!;
  const pay = Number(salary);
  const eq = equivalentSalary(pay, a.all, b.all);
  const diff = pctDiff(a.all, b.all);

  function pick(h: { slug: string; title: string }) {
    setJobError("");
    fetch(`/salary-data/${h.slug}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<JobPay>) : Promise.reject(r.status)))
      .then(setJob, (e) =>
        setJobError(
          e === 404
            ? `BLS does not publish pay for ${h.title}.`
            : "Pay data could not load. Check your connection and try again.",
        ),
      );
  }
  const jobIn = (abbr: string) => job?.states.find((s) => s.abbr === abbr)?.median ?? null;

  const rows: [string, keyof RppState][] = [
    ["All items", "all"],
    ["Housing (rents)", "housing"],
    ["Goods", "goods"],
    ["Utilities", "utilities"],
    ["Other services", "other"],
  ];

  return (
    <section aria-label="Cost of living calculator" className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] [&>*]:min-w-0">
      <div className="flex flex-col gap-5 rounded-lg border-[1.5px] border-mist bg-ice p-5 md:p-7">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="col-salary" className="text-small font-bold">
            Your salary now (before taxes)
          </label>
          <div className="relative">
            <span
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            >
              $
            </span>
            <input
              id="col-salary"
              type="number"
              inputMode="decimal"
              min={0}
              step="1000"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              className={`${field} pl-8`}
            />
          </div>
        </div>
        <StateSelect id="col-from" label="Where you live now" value={from} onChange={setFrom} states={states} />
        <StateSelect id="col-to" label="Where you are thinking of moving" value={to} onChange={setTo} states={states} />
        <button
          type="button"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          className="h-11 self-start rounded-full border-[1.5px] border-field-border bg-white px-5 text-small font-extrabold text-ink hover:border-primary"
        >
          ⇅ Swap states
        </button>
      </div>

      <div className="flex flex-col gap-5" aria-live="polite">
        {eq ? (
          <div className="rounded-lg border-[1.5px] border-mist p-5 md:p-7">
            <p className="m-0 text-small font-bold text-muted">
              To match {usd(pay)} in {a.state}, you would need about
            </p>
            <p className="m-0 font-display text-[clamp(36px,6vw,52px)] leading-tight font-bold tabular">{usd(eq)}</p>
            <p className="m-0 text-slate">
              in {b.state}.{" "}
              {from === to
                ? "Same state, same prices."
                : `Prices in ${b.state} are ${Math.abs(diff).toFixed(1)}% ${diff > 0 ? "higher" : "lower"} than in ${a.state} overall (${year}).`}
            </p>
            <table className="mt-4 w-full border-collapse text-left">
              <caption className="pb-2 text-left text-small text-muted">
                Price levels, U.S. average = 100 (BEA {year})
              </caption>
              <thead>
                <tr className="border-b-[1.5px] border-mist text-small">
                  <th scope="col" className="py-2 pr-2">
                    Category
                  </th>
                  <th scope="col" className="py-2 text-right">
                    {a.abbr}
                  </th>
                  <th scope="col" className="py-2 text-right">
                    {b.abbr}
                  </th>
                  <th scope="col" className="py-2 text-right">
                    Difference
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([l, k]) => (
                  <tr key={k} className="border-b border-mist last:border-0">
                    <th scope="row" className="py-2 pr-2 font-normal text-slate">
                      {l}
                    </th>
                    <td className="py-2 text-right tabular">{(a[k] as number).toFixed(1)}</td>
                    <td className="py-2 text-right tabular">{(b[k] as number).toFixed(1)}</td>
                    <td className="py-2 text-right font-bold tabular">
                      {signed(pctDiff(a[k] as number, b[k] as number))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="m-0 rounded-lg border-[1.5px] border-mist p-5 text-muted">Enter a salary above 0.</p>
        )}

        <div className="flex flex-col gap-3 rounded-lg border-[1.5px] border-mist p-5 md:p-7">
          <JobPicker
            label="Optional: compare pay for your job"
            buttonLabel="Compare"
            placeholder="e.g. Electrician"
            onPick={pick}
          />
          {jobError && (
            <p role="alert" className="m-0 text-loss">
              {jobError}
            </p>
          )}
          {job && (
            <div className="flex flex-col gap-2">
              {[a, b].map((s) => {
                const m = jobIn(s.abbr);
                return (
                  <p key={s.abbr} className="m-0">
                    <strong>{s.state}:</strong>{" "}
                    {m ? (
                      <>
                        median {usd(m)} for {job.title.toLowerCase()}, worth about{" "}
                        <strong>{usd(m / (s.all / 100))}</strong> at U.S.-average prices
                      </>
                    ) : (
                      <span className="text-muted">BLS does not publish a median for this job here.</span>
                    )}
                  </p>
                );
              })}
              {jobIn(a.abbr) && jobIn(b.abbr) && from !== to && (
                <p className="m-0 rounded-md bg-ice px-4 py-3 text-slate">
                  {(() => {
                    const ra = jobIn(a.abbr)! / (a.all / 100);
                    const rb = jobIn(b.abbr)! / (b.all / 100);
                    const d = pctDiff(ra, rb);
                    return Math.abs(d) < 1
                      ? `After prices, typical pay for this job goes about as far in ${b.state} as in ${a.state}.`
                      : `After prices, typical pay for this job goes ${Math.abs(d).toFixed(0)}% ${d > 0 ? "further" : "less far"} in ${b.state} than in ${a.state}.`;
                  })()}
                </p>
              )}
              <p className="m-0 text-small text-muted">
                Pay: BLS OEWS May 2025 state medians{job.group ? ` for the broader group "${job.group}"` : ""}.{" "}
                <Link href={`/careers/${job.slug}/salary`}>Pay in every state →</Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
