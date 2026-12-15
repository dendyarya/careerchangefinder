"use client";

import { useState } from "react";
import { offerValue, type Offer } from "@/lib/tools/money";
import { usd } from "@/lib/tools/pay";
import { n, NumField } from "./fields";

type Form = Record<keyof Offer, string>;
const A: Form = {
  salary: "75000",
  bonus: "3000",
  signing: "0",
  matchPct: "4",
  premiumMonthly: "180",
  ptoDays: "15",
  hoursWeek: "40",
  commuteMinutes: "35",
  officeDays: "5",
  commuteCostMonthly: "150",
};
const B: Form = {
  salary: "80000",
  bonus: "0",
  signing: "2000",
  matchPct: "3",
  premiumMonthly: "260",
  ptoDays: "10",
  hoursWeek: "45",
  commuteMinutes: "0",
  officeDays: "0",
  commuteCostMonthly: "0",
};

const FIELDS: { k: keyof Offer; label: string; prefix?: string; suffix?: string; help?: string }[] = [
  { k: "salary", label: "Base salary (yearly)", prefix: "$" },
  { k: "bonus", label: "Yearly bonus (expected)", prefix: "$" },
  { k: "signing", label: "Signing bonus (one-time)", prefix: "$" },
  { k: "matchPct", label: "401(k) match", suffix: "%", help: "% of salary the employer adds" },
  { k: "premiumMonthly", label: "Your health premium per month", prefix: "$" },
  { k: "ptoDays", label: "Paid time off (days a year)" },
  { k: "hoursWeek", label: "Hours worked per week" },
  { k: "commuteMinutes", label: "Commute, one way (minutes)" },
  { k: "officeDays", label: "Office days per week", help: "0 if fully remote" },
  { k: "commuteCostMonthly", label: "Commute cost per month", prefix: "$", help: "Gas, parking, transit" },
];

const toOffer = (f: Form) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, n(v)])) as unknown as Offer;

export function JobOfferCompare() {
  const [forms, setForms] = useState<[Form, Form]>([A, B]);
  const [names, setNames] = useState<[string, string]>(["Offer A", "Offer B"]);
  const vals = forms.map((f) => offerValue(toOffer(f)));
  const set = (i: 0 | 1, k: keyof Offer, v: string) =>
    setForms((fs) => (i === 0 ? [{ ...fs[0], [k]: v }, fs[1]] : [fs[0], { ...fs[1], [k]: v }]));
  const [va, vb] = vals;
  const winner = va && vb ? (Math.abs(va.total - vb.total) < 1 ? null : va.total > vb.total ? 0 : 1) : null;
  const hourWinner = va && vb ? (va.hourlyWithCommute > vb.hourlyWithCommute ? 0 : 1) : null;

  const rows: [string, (v: NonNullable<(typeof vals)[0]>, i: number) => string][] = [
    ["Salary + bonus", (_, i) => usd(n(forms[i]!.salary) + n(forms[i]!.bonus))],
    ["401(k) match", (v) => usd(v.match)],
    ["Health premiums (you pay)", (v) => `−${usd(v.premiums)}`],
    ["Commute costs", (v) => `−${usd(v.commuteCost)}`],
    ["Total yearly value", (v) => usd(v.total)],
    ["First year (with signing bonus)", (v) => usd(v.year1)],
    ["Hours worked a year", (v) => Math.round(v.workHours).toLocaleString("en-US")],
    ["Hours commuting a year", (v) => Math.round(v.commuteHours).toLocaleString("en-US")],
    ["Value per hour worked", (v) => usd(v.hourly, true)],
    ["Value per hour incl. commute", (v) => usd(v.hourlyWithCommute, true)],
  ];

  return (
    <section aria-label="Job offer comparison calculator" className="flex flex-col gap-6">
      <div className="grid gap-5 md:grid-cols-2">
        {([0, 1] as const).map((i) => (
          <fieldset
            key={i}
            className="m-0 flex min-w-0 flex-col gap-4 rounded-lg border-[1.5px] border-mist bg-ice p-5 md:p-6"
          >
            <legend className="sr-only">{names[i]}</legend>
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor={`jo-name-${i}`} className="text-small font-bold">
                Name this offer
              </label>
              <input
                id={`jo-name-${i}`}
                value={names[i]}
                maxLength={40}
                onChange={(e) => setNames((ns) => (i === 0 ? [e.target.value, ns[1]] : [ns[0], e.target.value]))}
                className="h-12 w-full rounded-[12px] border-[1.5px] border-field-border bg-white px-4 font-display text-[20px] font-bold"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {FIELDS.map((f) => (
                <NumField
                  key={f.k}
                  id={`jo-${f.k}-${i}`}
                  label={f.label}
                  value={forms[i]![f.k]}
                  onChange={(v) => set(i, f.k, v)}
                  prefix={f.prefix}
                  suffix={f.suffix}
                  help={f.help}
                />
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div aria-live="polite" className="flex flex-col gap-4 rounded-lg border-[1.5px] border-mist p-5 md:p-7">
        {va && vb ? (
          <>
            <h2 className="m-0 font-display text-[clamp(24px,3.4vw,32px)] font-bold">
              {winner === null
                ? "Both offers are worth about the same per year"
                : `${names[winner] || (winner ? "Offer B" : "Offer A")} is worth ${usd(Math.abs(va.total - vb.total))} more a year`}
            </h2>
            {hourWinner !== null && winner !== null && hourWinner !== winner && (
              <p className="m-0 rounded-md bg-ice px-4 py-3 text-slate">
                But per hour of your time (work plus commute), {names[hourWinner] || "the other offer"} pays more:{" "}
                {usd((hourWinner ? vb : va).hourlyWithCommute, true)} vs{" "}
                {usd((hourWinner ? va : vb).hourlyWithCommute, true)}.
              </p>
            )}
            <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label="Offer comparison table">
              <table className="w-full min-w-[440px] border-collapse text-left">
                <caption className="sr-only">Offer comparison</caption>
                <thead>
                  <tr className="border-b-[1.5px] border-mist">
                    <th scope="col" className="py-2">
                      <span className="sr-only">Item</span>
                    </th>
                    <th scope="col" className="py-2 text-right">
                      {names[0] || "Offer A"}
                    </th>
                    <th scope="col" className="py-2 text-right">
                      {names[1] || "Offer B"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([l, f]) => (
                    <tr key={l} className={`border-b border-mist ${l.startsWith("Total") ? "font-bold" : ""}`}>
                      <th scope="row" className="py-2 pr-3 font-normal text-slate">
                        {l}
                      </th>
                      <td className="py-2 text-right tabular">{f(va, 0)}</td>
                      <td className="py-2 text-right tabular">{f(vb, 1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="m-0 text-small text-muted">
              Before taxes. The 401(k) match assumes you contribute enough to get all of it. Paid time off lowers the
              hours you work for the same pay. Not counted: stock, vesting rules, pension, career growth and how much
              you like the work.
            </p>
          </>
        ) : (
          <p className="m-0 text-muted">
            Fill in both offers: salary above 0, up to 100 hours a week, up to 7 office days and up to 100 PTO days.
          </p>
        )}
      </div>
    </section>
  );
}
