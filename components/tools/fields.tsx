"use client";

/** Shared form fields for the calculators. */
export const fieldCls =
  "h-[52px] w-full rounded-[12px] border-[1.5px] border-field-border bg-white px-4 text-body text-ink tabular placeholder:text-muted";

export function NumField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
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
  suffix?: string;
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
          className={`${fieldCls} ${prefix ? "pl-8" : ""} ${suffix ? "pr-9" : ""}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>
      {help && (
        <span id={`${id}-help`} className="text-small text-muted">
          {help}
        </span>
      )}
    </div>
  );
}

export function Toggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-small font-bold" id={`tg-${label.replace(/\W+/g, "-")}`}>
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`tg-${label.replace(/\W+/g, "-")}`}
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(v)}
            className={`min-h-12 rounded-[12px] border-[1.5px] px-2 font-extrabold ${
              value === v ? "border-primary bg-primary text-white" : "border-field-border bg-white text-ink"
            }`}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

export const n = (s: string) => (s.trim() === "" ? NaN : Number(s));
