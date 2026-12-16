"use client";

import Link from "next/link";
import { useState } from "react";
import cpi from "@/data/processed/cpi.json";
import { pctChange, raise, realRaise } from "@/lib/tools/money";
import { usd } from "@/lib/tools/pay";
import { n, NumField, Toggle } from "./fields";

export function RaiseCalculator() {
  const [mode, setMode] = useState<"raise" | "compare">("raise");
  const [unit, setUnit] = useState<"year" | "hour">("year");
  const [pay, setPay] = useState("55000");
  const [kind, setKind] = useState<"pct" | "amount">("pct");
  const [value, setValue] = useState("4");
  const [newPay, setNewPay] = useState("60000");
  const [infl, setInfl] = useState(String(cpi.rate));

  const cur = n(pay);
  const r =
    mode === "raise"
      ? raise(cur, kind, n(value))
      : (() => {
          const p = pctChange(cur, n(newPay));
          return p === null || !(n(newPay) >= 0) ? null : { newPay: n(newPay), diff: n(newPay) - cur, pct: p };
        })();
  const i = n(infl);
  const real = r && Number.isFinite(i) && i > -100 ? realRaise(r.pct, i) : null;
  const per = unit === "hour" ? "an hour" : "a year";
  const yearly = (x: number) => (unit === "hour" ? x * 2080 : x);

  return (
    <section aria-label="Raise calculator" className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] [&>*]:min-w-0">
      <div className="flex flex-col gap-5 rounded-lg border-[1.5px] border-mist bg-ice p-5 md:p-7">
        <Toggle
          label="What do you want to work out?"
          value={mode}
          onChange={setMode}
          options={[
            ["raise", "My new pay after a raise"],
            ["compare", "% between two salaries"],
          ]}
        />
        <Toggle
          label="Pay is"
          value={unit}
          onChange={setUnit}
          options={[
            ["year", "Yearly"],
            ["hour", "Hourly"],
          ]}
        />
        <NumField id="rc-pay" label={`Current pay ${per}`} value={pay} onChange={setPay} prefix="$" />
        {mode === "raise" ? (
          <>
            <Toggle
              label="Raise as"
              value={kind}
              onChange={setKind}
              options={[
                ["pct", "Percent"],
                ["amount", "Dollar amount"],
              ]}
            />
            <NumField
              id="rc-value"
              label={kind === "pct" ? "Raise (%)" : `Raise ($ ${per})`}
              value={value}
              onChange={setValue}
              prefix={kind === "amount" ? "$" : undefined}
              suffix={kind === "pct" ? "%" : undefined}
              min={-100}
            />
          </>
        ) : (
          <NumField id="rc-new" label={`New pay ${per}`} value={newPay} onChange={setNewPay} prefix="$" />
        )}
        <NumField
          id="rc-infl"
          label="Inflation over the year (%)"
          value={infl}
          onChange={setInfl}
          suffix="%"
          min={-50}
          help={`Default: ${cpi.rate}%, consumer prices over the ${cpi.period} (BLS CPI-U).`}
        />
      </div>

      <div aria-live="polite" className="flex flex-col gap-5">
        {r ? (
          <div className="rounded-lg border-[1.5px] border-mist p-5 md:p-7">
            <p className="m-0 text-small font-bold text-muted">
              {mode === "raise" ? "Your new pay" : "Percent change"}
            </p>
            <p className="m-0 font-display text-[clamp(36px,6vw,52px)] leading-tight font-bold tabular">
              {mode === "raise"
                ? `${usd(r.newPay, unit === "hour")} ${per}`
                : `${r.pct >= 0 ? "+" : "−"}${Math.abs(r.pct).toFixed(2)}%`}
            </p>
            <table className="mt-4 w-full border-collapse text-left">
              <caption className="sr-only">Raise details</caption>
              <tbody>
                {(
                  [
                    ["Raise", `${r.pct >= 0 ? "+" : "−"}${Math.abs(r.pct).toFixed(2)}%`],
                    ...(unit === "hour" ? ([["Difference an hour", usd(r.diff, true)]] as [string, string][]) : []),
                    ["Difference a year", usd(yearly(r.diff))],
                    ["Difference a month", usd(yearly(r.diff) / 12)],
                    ["Difference per biweekly paycheck", usd(yearly(r.diff) / 26)],
                    ...(real !== null
                      ? ([["Raise after inflation", `${real >= 0 ? "+" : "−"}${Math.abs(real).toFixed(2)}%`]] as [
                          string,
                          string,
                        ][])
                      : []),
                  ] as [string, string][]
                ).map(([l, v]) => (
                  <tr key={l} className="border-b border-mist last:border-0">
                    <th scope="row" className="py-2 pr-3 font-normal text-slate">
                      {l}
                    </th>
                    <td className="py-2 text-right font-display font-bold tabular">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {real !== null && (
              <p
                className={`m-0 mt-3 rounded-md px-4 py-3 ${real >= 0 ? "bg-[#E7F5EF] text-gain" : "bg-[#FBEDEE] text-loss"}`}
              >
                {real >= 0
                  ? `Your raise beats ${i}% inflation: your buying power grows about ${real.toFixed(1)}%.`
                  : `Your raise is below ${i}% inflation: your buying power falls about ${Math.abs(real).toFixed(1)}%.`}
              </p>
            )}
            <p className="m-0 mt-3 text-small text-muted">
              Before taxes.{unit === "hour" ? " Yearly figures assume 2,080 hours (40 a week)." : ""} Latest inflation:{" "}
              <Link href={cpi.news}>BLS consumer prices report</Link>.
            </p>
          </div>
        ) : (
          <p className="m-0 rounded-lg border-[1.5px] border-mist p-5 text-muted">
            Enter your current pay (above 0) and a raise or new pay.
          </p>
        )}
      </div>
    </section>
  );
}
