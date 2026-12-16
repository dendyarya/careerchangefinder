"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { JobPicker } from "@/components/career-change/JobPicker";
import { careerSwitch } from "@/lib/tools/money";
import { usd } from "@/lib/tools/pay";
import { n, NumField } from "./fields";

interface SalaryData {
  slug: string;
  title: string;
  national: { p10: number | null; p25: number | null; median: number | null };
}

const ym = (m: number) => {
  const y = Math.floor(m / 12);
  const r = m % 12;
  return (
    [y ? `${y} year${y > 1 ? "s" : ""}` : "", r ? `${r} month${r > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ") ||
    "right away"
  );
};

function Chart({ yearly }: { yearly: { year: number; old: number; neu: number }[] }) {
  // draw at the container's real width so labels stay 12px on phones
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e!.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = W < 480 ? 200 : 240;
  const pad = { l: 64, r: 12, t: 12, b: 28 };
  const max = Math.max(...yearly.flatMap((y) => [y.old, y.neu]), 1);
  const min = Math.min(0, ...yearly.map((y) => y.neu));
  const x = (i: number) => pad.l + (i / Math.max(1, yearly.length)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  const line = (k: "old" | "neu") => [`M${x(0)},${y(0)}`, ...yearly.map((p, i) => `L${x(i + 1)},${y(p[k])}`)].join(" ");
  const ticks = [0, 0.5, 1].map((f) => min + f * (max - min));
  return (
    <div ref={box} className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        className="block h-auto max-w-full"
        role="img"
        aria-label="Cumulative earnings on both paths by year"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e3e9f0" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" fontSize="12" fill="#5b6b7f">
              {t >= 1e6 ? `$${(t / 1e6).toFixed(1)}M` : `$${Math.round(t / 1000)}k`}
            </text>
          </g>
        ))}
        {yearly.map((p, i) =>
          (W >= 480 ? yearly.length <= 12 : yearly.length <= 6) || (i + 1) % 5 === 0 ? (
            <text key={p.year} x={x(i + 1)} y={H - 8} textAnchor="middle" fontSize="12" fill="#5b6b7f">
              {p.year}
            </text>
          ) : null,
        )}
        <path d={line("old")} fill="none" stroke="#9aa8b8" strokeWidth="3" strokeDasharray="6 4" />
        <path d={line("neu")} fill="none" stroke="#1f5fbf" strokeWidth="3" />
      </svg>
    </div>
  );
}

export function CareerChangeCalc() {
  const [cur, setCur] = useState("45000");
  const [neu, setNeu] = useState("62000");
  const [target, setTarget] = useState<SalaryData | null>(null);
  const [curJob, setCurJob] = useState<SalaryData | null>(null);
  const [err, setErr] = useState("");
  const [months, setMonths] = useState("12");
  const [trainInc, setTrainInc] = useState("20000");
  const [cost, setCost] = useState("8000");
  const [raiseOld, setRaiseOld] = useState("3");
  const [raiseNew, setRaiseNew] = useState("3");
  const [years, setYears] = useState("10");

  const load = (h: { slug: string; title: string }, which: "cur" | "new") => {
    setErr("");
    fetch(`/salary-data/${h.slug}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<SalaryData>) : Promise.reject(r.status)))
      .then(
        (d) => {
          if (which === "cur") {
            setCurJob(d);
            if (d.national.median) setCur(String(d.national.median));
          } else {
            setTarget(d);
            const start = d.national.p25 ?? d.national.median;
            if (start) setNeu(String(start));
          }
        },
        (e) =>
          setErr(
            e === 404
              ? `BLS does not publish pay for ${h.title}; enter the pay yourself.`
              : "Pay data could not load; enter the pay yourself.",
          ),
      );
  };

  const r = careerSwitch({
    currentPay: n(cur),
    newPay: n(neu),
    trainingMonths: n(months),
    trainingIncome: n(trainInc),
    trainingCost: n(cost),
    raiseOld: n(raiseOld),
    raiseNew: n(raiseNew),
    years: n(years),
  });

  return (
    <section
      aria-label="Career change pay calculator"
      className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] [&>*]:min-w-0"
    >
      <div className="flex flex-col gap-5 rounded-lg border-[1.5px] border-mist bg-ice p-5 md:p-7">
        <JobPicker
          label="Your current job (optional)"
          buttonLabel="Use"
          placeholder="e.g. Retail salesperson"
          onPick={(h) => load(h, "cur")}
        />
        <NumField
          id="cc-cur"
          label="Your pay now (yearly)"
          value={cur}
          onChange={setCur}
          prefix="$"
          step="1000"
          help={curJob ? `BLS median for ${curJob.title.toLowerCase()}` : undefined}
        />
        <JobPicker
          label="Career you are considering (optional)"
          buttonLabel="Use"
          placeholder="e.g. Electrician"
          onPick={(h) => load(h, "new")}
        />
        {err && (
          <p role="alert" className="m-0 text-loss">
            {err}
          </p>
        )}
        <NumField
          id="cc-new"
          label="Starting pay in the new career (yearly)"
          value={neu}
          onChange={setNeu}
          prefix="$"
          step="1000"
          help={
            target
              ? `25th percentile for ${target.title.toLowerCase()}, a rough guide for starting pay (median ${usd(target.national.median ?? 0)})`
              : "New entrants often start below the median."
          }
        />
        <div className="grid grid-cols-2 gap-3">
          <NumField
            id="cc-months"
            label="Training time (months)"
            value={months}
            onChange={setMonths}
            step="1"
            max={120}
          />
          <NumField id="cc-cost" label="Training cost" value={cost} onChange={setCost} prefix="$" step="500" />
        </div>
        <NumField
          id="cc-traininc"
          label="Income while training (yearly)"
          value={trainInc}
          onChange={setTrainInc}
          prefix="$"
          step="1000"
          help="Part-time work or an apprenticeship wage; 0 if none."
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <NumField id="cc-ro" label="Raise now" value={raiseOld} onChange={setRaiseOld} suffix="%" min={-20} />
          <NumField id="cc-rn" label="Raise new" value={raiseNew} onChange={setRaiseNew} suffix="%" min={-20} />
          <NumField id="cc-years" label="Years" value={years} onChange={setYears} step="1" max={40} />
        </div>
      </div>

      <div aria-live="polite" className="flex flex-col gap-5">
        {r ? (
          <div className="flex flex-col gap-4 rounded-lg border-[1.5px] border-mist p-5 md:p-7">
            <p className="m-0 text-small font-bold text-muted">Break-even point</p>
            <p className="m-0 font-display text-[clamp(32px,5.4vw,48px)] leading-tight font-bold">
              {r.breakEven === null
                ? `Not within ${n(years)} years`
                : r.breakEven === 0
                  ? "Right away"
                  : `After ${ym(r.breakEven)}`}
            </p>
            <p className="m-0 text-slate">
              {r.breakEven === null
                ? "With these numbers, the new career does not catch up with your current path in this period."
                : `That is when your total earnings in the new career, after training costs and lower income while training, catch up with staying put.`}{" "}
              After {n(years)} years you would be{" "}
              <strong className={r.diff >= 0 ? "text-gain" : "text-loss"}>
                {usd(Math.abs(r.diff))} {r.diff >= 0 ? "ahead" : "behind"}
              </strong>
              .
            </p>
            <Chart yearly={r.yearly} />
            <p className="m-0 flex flex-wrap gap-4 text-small">
              <span className="flex items-center gap-2">
                <span className="inline-block h-1 w-6 bg-[#1f5fbf]" aria-hidden="true" /> New career (total earned)
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="inline-block h-1 w-6 border-t-[3px] border-dashed border-[#9aa8b8]"
                  aria-hidden="true"
                />{" "}
                Staying put
              </span>
            </p>
            <p className="m-0 text-small text-muted">
              Before taxes. Training cost is paid up front; raises apply once a year. Pay figures from BLS OEWS May 2025
              when you pick a job. A planning estimate, not a promise of future pay.
            </p>
            {target && (
              <Link href={`/careers/${target.slug}`} className="font-extrabold">
                How to become: {target.title.toLowerCase()} →
              </Link>
            )}
          </div>
        ) : (
          <p className="m-0 rounded-lg border-[1.5px] border-mist p-5 text-muted">
            Enter your pay, a starting pay above 0, up to 120 months of training and 1 to 40 years.
          </p>
        )}
      </div>
    </section>
  );
}
