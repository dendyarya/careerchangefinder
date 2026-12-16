"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { convertPay, usd } from "@/lib/tools/pay";

interface PayRow {
  s: string;
  t: string;
  m: number;
  g: 0 | 1;
}

const field =
  "h-[52px] w-full rounded-[12px] border-[1.5px] border-field-border bg-white px-4 text-body text-ink tabular placeholder:text-muted";

function Num({
  id,
  label,
  value,
  onChange,
  prefix,
  step = "any",
  min = 0,
  max,
  help,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  step?: string;
  min?: number;
  max?: number;
  help?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-small font-bold">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={help ? `${id}-help` : undefined}
          className={`${field} ${prefix ? "pl-8" : ""}`}
        />
      </div>
      {help && (
        <span id={`${id}-help`} className="text-small text-muted">
          {help}
        </span>
      )}
    </div>
  );
}

export function SalaryToHourly() {
  const [from, setFrom] = useState<"annual" | "hourly">("annual");
  const [amount, setAmount] = useState("60000");
  const [hours, setHours] = useState("40");
  const [weeks, setWeeks] = useState("52");
  const [rows, setRows] = useState<PayRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/pay-data.json")
      .then((r) => (r.ok ? (r.json() as Promise<PayRow[]>) : Promise.reject(r.status)))
      .then(setRows, () => setFailed(true));
  }, []);

  const r = convertPay(Number(amount), from, Number(hours), Number(weeks));
  const near = useMemo(() => {
    if (!r || !rows) return [];
    const target = r.annual;
    return rows
      .filter((x) => !x.g)
      .map((x) => ({ ...x, d: Math.abs(x.m - target) / target }))
      .filter((x) => x.d <= 0.05)
      .sort((a, b) => a.d - b.d)
      .slice(0, 6)
      .sort((a, b) => b.m - a.m);
  }, [r, rows]);

  function switchTo(m: "annual" | "hourly") {
    if (m === from) return;
    if (r) setAmount(m === "hourly" ? r.hourly.toFixed(2) : String(Math.round(r.annual)));
    setFrom(m);
  }

  const lines: [string, number, boolean][] = r
    ? [
        ["Hourly", r.hourly, true],
        ["Daily (5-day week)", r.daily, true],
        ["Weekly", r.weekly, false],
        ["Every two weeks (biweekly)", r.biweekly, false],
        ["Twice a month (semimonthly)", r.semimonthly, false],
        ["Monthly", r.monthly, false],
        ["Yearly", r.annual, false],
      ]
    : [];

  return (
    <section aria-label="Salary to hourly calculator" className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] [&>*]:min-w-0">
      <div className="flex flex-col gap-5 rounded-lg border-[1.5px] border-mist bg-ice p-5 md:p-7">
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-small font-bold">I know my</legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="I know my">
            {(
              [
                ["annual", "Yearly salary"],
                ["hourly", "Hourly wage"],
              ] as const
            ).map(([m, l]) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={from === m}
                onClick={() => switchTo(m)}
                className={`h-12 rounded-[12px] border-[1.5px] font-extrabold ${
                  from === m ? "border-primary bg-primary text-white" : "border-field-border bg-white text-ink"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </fieldset>
        <Num
          id="sh-amount"
          label={from === "annual" ? "Yearly salary (before taxes)" : "Hourly wage (before taxes)"}
          value={amount}
          onChange={setAmount}
          prefix="$"
          step={from === "annual" ? "1000" : "0.25"}
        />
        <div className="grid grid-cols-2 gap-3">
          <Num id="sh-hours" label="Hours per week" value={hours} onChange={setHours} step="1" max={168} />
          <Num
            id="sh-weeks"
            label="Paid weeks per year"
            value={weeks}
            onChange={setWeeks}
            step="1"
            max={52}
            help="52 if you get paid time off"
          />
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {r ? (
          <>
            <div className="rounded-lg border-[1.5px] border-mist p-5 md:p-7" aria-live="polite">
              <p className="m-0 text-small font-bold text-muted">
                {from === "annual"
                  ? `${usd(Number(amount))} a year is about`
                  : `${usd(Number(amount), true)} an hour is about`}
              </p>
              <p className="m-0 font-display text-[clamp(36px,6vw,52px)] leading-tight font-bold tabular">
                {from === "annual" ? `${usd(r.hourly, true)} an hour` : `${usd(r.annual)} a year`}
              </p>
              <table className="mt-4 w-full border-collapse text-left">
                <caption className="sr-only">Pay broken down by period</caption>
                <tbody>
                  {lines.map(([l, v, c]) => (
                    <tr key={l} className="border-b border-mist last:border-0">
                      <th scope="row" className="py-2 pr-3 font-normal text-slate">
                        {l}
                      </th>
                      <td className="py-2 text-right font-display font-bold tabular">{usd(v, c)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="m-0 mt-3 text-small text-muted">
                Before taxes and deductions. Based on {Number(hours)} hours a week and {Number(weeks)} paid weeks a year
                ({(Number(hours) * Number(weeks)).toLocaleString("en-US")} paid hours).
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <h2 className="m-0 font-display text-[22px] font-bold">Careers with a median pay near {usd(r.annual)}</h2>
              {failed ? (
                <p className="m-0 text-muted">
                  The career list could not load. Check your connection and reload the page.
                </p>
              ) : !rows ? (
                <p className="m-0 text-muted">Loading careers…</p>
              ) : near.length === 0 ? (
                <p className="m-0 text-muted">
                  No career has a national median within 5% of this pay. See{" "}
                  <Link href="/careers/salary/high-paying">high-paying jobs</Link>.
                </p>
              ) : (
                <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                  {near.map((c) => (
                    <li key={c.s}>
                      <Link
                        href={`/careers/${c.s}/salary`}
                        className="flex justify-between gap-3 rounded-md border-[1.5px] border-mist px-4 py-3 font-bold text-ink no-underline hover:border-primary"
                      >
                        <span>{c.t}</span>
                        <span className="shrink-0 font-display text-muted tabular">{usd(c.m)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <p className="m-0 text-small text-muted">National median annual pay, BLS OEWS May 2025.</p>
            </div>
          </>
        ) : (
          <p className="m-0 rounded-lg border-[1.5px] border-mist p-5 text-muted" aria-live="polite">
            Enter a pay amount above 0, up to 168 hours a week and up to 52 weeks a year.
          </p>
        )}
      </div>
    </section>
  );
}
