"use client";

import { useState } from "react";
import { overtime } from "@/lib/tools/money";
import { usd } from "@/lib/tools/pay";
import { n, NumField } from "./fields";

export function OvertimeCalculator() {
  const [rate, setRate] = useState("22");
  const [hours, setHours] = useState("48");
  const [mult, setMult] = useState("1.5");
  const [dt, setDt] = useState("0");

  const total = n(hours);
  const regular = Math.min(40, total);
  const otHours = Math.max(0, total - 40) - (n(dt) || 0);
  const r = otHours >= 0 ? overtime(n(rate), regular, otHours, n(mult), n(dt) || 0) : null;

  return (
    <section aria-label="Overtime calculator" className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] [&>*]:min-w-0">
      <div className="flex flex-col gap-5 rounded-lg border-[1.5px] border-mist bg-ice p-5 md:p-7">
        <NumField id="ot-rate" label="Regular hourly rate" value={rate} onChange={setRate} prefix="$" step="0.25" />
        <NumField
          id="ot-hours"
          label="Total hours worked this week"
          value={hours}
          onChange={setHours}
          step="0.25"
          max={168}
          help="Hours over 40 in the workweek count as overtime under federal law."
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="ot-mult" className="text-small font-bold">
            Overtime rate
          </label>
          <select
            id="ot-mult"
            value={mult}
            onChange={(e) => setMult(e.target.value)}
            className="h-[52px] w-full rounded-[12px] border-[1.5px] border-field-border bg-white px-4 text-body"
          >
            <option value="1.5">Time and a half (1.5×), federal minimum</option>
            <option value="2">Double time (2×)</option>
          </select>
        </div>
        <NumField
          id="ot-dt"
          label="Of the overtime hours, how many are double time?"
          value={dt}
          onChange={setDt}
          step="0.25"
          help="For example, hours over 12 in a day in California. Leave 0 if none."
        />
      </div>

      <div aria-live="polite" className="flex flex-col gap-5">
        {r ? (
          <div className="rounded-lg border-[1.5px] border-mist p-5 md:p-7">
            <p className="m-0 text-small font-bold text-muted">Gross pay for {total.toLocaleString("en-US")} hours</p>
            <p className="m-0 font-display text-[clamp(36px,6vw,52px)] leading-tight font-bold tabular">
              {usd(r.total, true)}
            </p>
            <table className="mt-4 w-full border-collapse text-left">
              <caption className="sr-only">Overtime pay breakdown</caption>
              <thead>
                <tr className="border-b-[1.5px] border-mist text-small">
                  <th scope="col" className="py-2">
                    Pay
                  </th>
                  <th scope="col" className="py-2 text-right">
                    Hours
                  </th>
                  <th scope="col" className="py-2 text-right">
                    Rate
                  </th>
                  <th scope="col" className="py-2 text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-mist">
                  <th scope="row" className="py-2 font-normal text-slate">
                    Regular
                  </th>
                  <td className="py-2 text-right tabular">{regular}</td>
                  <td className="py-2 text-right tabular">{usd(n(rate), true)}</td>
                  <td className="py-2 text-right font-bold tabular">{usd(r.regularPay, true)}</td>
                </tr>
                <tr className="border-b border-mist">
                  <th scope="row" className="py-2 font-normal text-slate">
                    Overtime ({n(mult)}×)
                  </th>
                  <td className="py-2 text-right tabular">{otHours}</td>
                  <td className="py-2 text-right tabular">{usd(r.otRate, true)}</td>
                  <td className="py-2 text-right font-bold tabular">{usd(r.otPay, true)}</td>
                </tr>
                {n(dt) > 0 && (
                  <tr className="border-b border-mist">
                    <th scope="row" className="py-2 font-normal text-slate">
                      Double time (2×)
                    </th>
                    <td className="py-2 text-right tabular">{n(dt)}</td>
                    <td className="py-2 text-right tabular">{usd(r.dtRate, true)}</td>
                    <td className="py-2 text-right font-bold tabular">{usd(r.dtPay, true)}</td>
                  </tr>
                )}
              </tbody>
            </table>
            <p className="m-0 mt-3 text-slate">
              Overtime adds <strong>{usd(r.otPay + r.dtPay, true)}</strong> this week. Average pay across all hours:{" "}
              <strong>{usd(r.avgRate, true)}</strong> an hour. If every week looked like this: about{" "}
              <strong>{usd(r.total * 52)}</strong> a year.
            </p>
            <p className="m-0 mt-3 text-small text-muted">
              Before taxes. Uses your base hourly rate. The legal &ldquo;regular rate&rdquo; for overtime includes all pay for
              your work, such as nondiscretionary bonuses (production, attendance or safety bonuses), so it can be higher.
            </p>
          </div>
        ) : (
          <p className="m-0 rounded-lg border-[1.5px] border-mist p-5 text-muted">
            Enter an hourly rate above 0 and up to 168 hours. Double-time hours cannot be more than the hours over 40.
          </p>
        )}
      </div>
    </section>
  );
}
