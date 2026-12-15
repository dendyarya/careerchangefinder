"use client";

import Link from "next/link";
import { useState } from "react";
import { JobPicker } from "@/components/career-change/JobPicker";

interface Named {
  name: string;
  value: number;
}
interface ResumeData {
  slug: string;
  title: string;
  skills: Named[];
  knowledge: Named[];
  styles: string[];
  tasks: string[];
  titles: string[];
}

/** O*NET importance (1-5) in words. */
const level = (v: number) => (v >= 4 ? "Very important" : v >= 3.5 ? "Important" : v >= 3 ? "Useful" : "Less central");
/** "Knowledge" names that read better on a resume with a word added. */
const KNOW: Record<string, string> = {
  "Customer and Personal Service": "Customer service",
  "Administration and Management": "Business administration and management",
  "English Language": "Written and spoken English",
  Administrative: "Office and administrative procedures",
  "Medicine and Dentistry": "Medical knowledge",
  "Education and Training": "Training and instruction",
  Mechanical: "Machines and tools",
};

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState<"" | "ok" | "fail">("");
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard
          .writeText(text)
          .then(
            () => setDone("ok"),
            () => setDone("fail"),
          )
          .finally(() => window.setTimeout(() => setDone(""), 2000))
      }
      className="h-10 rounded-full border-[1.5px] border-field-border bg-white px-4 text-small font-extrabold text-ink hover:border-primary"
    >
      {done === "ok" ? "Copied ✓" : done === "fail" ? "Copy failed: select the text" : label}
    </button>
  );
}

function Section({
  title,
  copy,
  copyLabel,
  children,
}: {
  title: string;
  copy: string;
  copyLabel: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border-[1.5px] border-mist p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="m-0 font-display text-[22px] font-bold">{title}</h3>
        <CopyButton text={copy} label={copyLabel} />
      </div>
      {children}
    </section>
  );
}

export function ResumeSkills() {
  const [d, setD] = useState<ResumeData | null>(null);
  const [error, setError] = useState("");

  function pick(h: { slug: string; title: string }) {
    setError("");
    fetch(`/resume-data/${h.slug}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<ResumeData>) : Promise.reject(r.status)))
      .then(setD, (e) =>
        setError(
          e === 404
            ? `O*NET has no detailed profile for ${h.title}. Try a related job title.`
            : "The skills could not load. Check your connection and try again.",
        ),
      );
  }

  // rated 3+ out of 5; when a job has few such ratings, show its top six instead
  const top = (xs: Named[]) => {
    const strong = xs.filter((x) => x.value >= 3);
    return strong.length >= 4 ? strong.slice(0, 12) : xs.slice(0, 6);
  };
  const skills = d ? top(d.skills) : [];
  const know = d ? top(d.knowledge).map((k) => ({ ...k, label: KNOW[k.name] ?? k.name })) : [];

  return (
    <section aria-label="Resume skills finder" className="flex max-w-[1080px] flex-col gap-6">
      <div className="rounded-lg border-[1.5px] border-mist bg-ice p-5 md:p-7">
        <JobPicker
          label="Which job is your resume for?"
          buttonLabel="Show skills"
          placeholder="e.g. Project manager"
          onPick={pick}
        />
        {error && (
          <p role="alert" className="m-0 mt-3 text-loss">
            {error}
          </p>
        )}
      </div>

      <div aria-live="polite" className="flex flex-col gap-5">
        {d && (
          <>
            <h2 className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">Resume skills for {d.title.toLowerCase()}</h2>
            <p className="m-0 max-w-[860px] text-slate">
              From the U.S. Department of Labor&rsquo;s O*NET profile of this job: the skills and knowledge employers
              rate as most important, the work styles that fit, and real job duties to turn into resume bullets. List
              only what you can back up with an example.
            </p>
            <div className="grid gap-5 lg:grid-cols-2">
              <Section title="Skills" copy={skills.map((s) => s.name).join(", ")} copyLabel="Copy skills">
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                  {skills.map((s) => (
                    <li key={s.name} className="flex justify-between gap-3 border-b border-mist pb-1.5 last:border-0">
                      <span className="font-bold">{s.name}</span>
                      <span className="shrink-0 text-small text-muted">{level(s.value)}</span>
                    </li>
                  ))}
                </ul>
              </Section>
              <Section title="Knowledge" copy={know.map((k) => k.label).join(", ")} copyLabel="Copy knowledge">
                {know.length ? (
                  <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                    {know.map((k) => (
                      <li key={k.name} className="flex justify-between gap-3 border-b border-mist pb-1.5 last:border-0">
                        <span className="font-bold">{k.label}</span>
                        <span className="shrink-0 text-small text-muted">{level(k.value)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="m-0 text-muted">No knowledge area is rated important for this job.</p>
                )}
              </Section>
            </div>
            <Section
              title="Duties to turn into resume bullets"
              copy={d.tasks.map((t) => `• ${t}`).join("\n")}
              copyLabel="Copy duties"
            >
              <ul className="m-0 flex flex-col gap-1.5 pl-5">
                {d.tasks.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="m-0 rounded-md bg-ice px-4 py-3 text-small text-slate">
                Make each bullet your own: start with a strong verb, add a number and a result. For example,
                &ldquo;Maintain accurate records&rdquo; becomes &ldquo;Kept records for 40+ clients a week with zero
                audit findings.&rdquo;
              </p>
            </Section>
            <div className="grid gap-5 lg:grid-cols-2">
              <Section title="Work styles (for your summary)" copy={d.styles.join(", ")} copyLabel="Copy work styles">
                <p className="m-0 flex flex-wrap gap-2">
                  {d.styles.map((s) => (
                    <span key={s} className="rounded-full bg-ice px-3 py-1 text-small font-bold text-primary">
                      {s}
                    </span>
                  ))}
                </p>
              </Section>
              {d.titles.length > 0 && (
                <Section title="Other job titles to search for" copy={d.titles.join(", ")} copyLabel="Copy titles">
                  <p className="m-0 text-slate">{d.titles.join(" · ")}</p>
                </Section>
              )}
            </div>
            <p className="m-0 flex flex-wrap gap-x-5 gap-y-2">
              <Link href={`/careers/${d.slug}`} className="font-extrabold">
                Full {d.title.toLowerCase()} career profile →
              </Link>
              <Link href="/transferable-skills" className="font-extrabold">
                Compare your skills with another job →
              </Link>
              <Link href="/guides/career-change-resume" className="font-extrabold">
                How to write a career change resume →
              </Link>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
