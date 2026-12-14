"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { money } from "@/lib/format";
import { clearResults, loadResults, type StoredResults } from "@/lib/resultsStore";
import { AREA_TEXT } from "@/lib/riasecText";
import { decode120, workStylesFrom } from "@/lib/scoring/bigFive120";
import {
  isFlat,
  matchProfile,
  partsTaken,
  type Part,
  type ProfileCareer,
  type ProfileInput,
} from "@/lib/scoring/profileMatch";
import { RIASEC } from "@/lib/scoring/stats";
import { ranked, type MotivationCareer, type StyleCareer } from "@/lib/scoring/workTests";

const PART_LABEL: Record<Part, string> = {
  interests: "Interests",
  workStyles: "Work styles",
  motivation: "Motivation",
};
const JZ = [
  { value: 0, label: "Any amount of training" },
  { value: 2, label: "Little to some preparation (Job Zone 1–2)" },
  { value: 3, label: "Up to medium preparation (Job Zone 1–3)" },
  { value: 4, label: "Up to considerable preparation (Job Zone 1–4)" },
];

function Card({
  done,
  title,
  detail,
  href,
  cta,
}: {
  done: boolean;
  title: string;
  detail: string;
  href: string;
  cta: string;
}) {
  return (
    <li
      className={`flex flex-col gap-2 rounded-lg border-[1.5px] p-5 ${done ? "border-primary bg-ice" : "border-mist"}`}
    >
      <span
        className={`self-start rounded-sm px-2 text-small font-extrabold ${done ? "bg-primary text-white" : "bg-mist text-slate"}`}
      >
        {done ? "Done" : "Not taken yet"}
      </span>
      <strong className="font-display text-[20px]">{title}</strong>
      <span className="text-[16px] text-slate">{detail}</span>
      <Link href={href} className="mt-auto font-extrabold">
        {cta} →
      </Link>
    </li>
  );
}

export function CareerProfile() {
  const [stored, setStored] = useState<StoredResults | null>(null);
  const [careers, setCareers] = useState<ProfileCareer[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [maxJz, setMaxJz] = useState(0);

  useEffect(() => {
    void Promise.resolve().then(() => setStored(loadResults()));
  }, []);

  const b5 = useMemo(() => (stored?.bigFive120 ? decode120(stored.bigFive120.code) : null), [stored]);
  const input: ProfileInput = useMemo(() => {
    if (!stored) return {};
    return {
      interests: stored.interests?.scores,
      workStyles: stored.workStyles?.scores ?? (b5 ? workStylesFrom(b5) : undefined),
      motivation: stored.motivation?.scores,
    };
  }, [stored, b5]);
  const parts = partsTaken(input);

  useEffect(() => {
    if (parts.length > 0 && !careers)
      Promise.all([
        fetch("/career-test-data.json").then((r) => r.json() as Promise<MotivationCareer[]>),
        fetch("/work-style-data.json").then((r) => r.json() as Promise<StyleCareer[]>),
      ]).then(
        ([base, st]) => {
          const styles = new Map(st.map((c) => [c.slug, c.styles]));
          setCareers(base.map((c) => ({ ...c, styles: styles.get(c.slug) ?? [] })));
        },
        () => setLoadFailed(true),
      );
  }, [parts.length, careers]);

  const matches = useMemo(
    () => (careers ? matchProfile(input, careers, { maxJobZone: maxJz || undefined, n: 20 }) : []),
    [input, careers, maxJz],
  );

  if (stored === null) return <p className="m-0 text-muted">Loading your results…</p>;

  const topLetters = input.interests
    ? [...RIASEC].sort((a, b) => input.interests![b] - input.interests![a]).slice(0, 3)
    : [];
  const topStyles = input.workStyles ? ranked(input.workStyles).slice(0, 3) : [];
  const topMot = input.motivation ? ranked(input.motivation).slice(0, 3) : [];
  const stylesFromB5 = !stored.workStyles && b5;

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="cp-tests" className="flex flex-col gap-4">
        <h2 id="cp-tests" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
          Your tests (
          {(["interests", "workStyles", "motivation"] as Part[]).filter((p) => input[p] !== undefined).length} of 3
          parts done)
        </h2>
        <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-4">
          <Card
            done={!!stored.interests}
            title="Interests"
            detail={
              topLetters.length
                ? `Top areas: ${topLetters.map((L) => AREA_TEXT[L]!.name).join(", ")}`
                : "What kind of work you enjoy (Holland codes)."
            }
            href="/career-test"
            cta={stored.interests ? "Retake the Free Career Test" : "Take the Free Career Test"}
          />
          <Card
            done={!!stored.workStyles}
            title="Work styles"
            detail={
              stored.workStyles
                ? `Top styles: ${topStyles.map((s) => s.name).join(", ")}`
                : "How you like to work, from attention to detail to leadership."
            }
            href="/work-style-test"
            cta={stored.workStyles ? "Retake the Work Style Test" : "Take the Work Style Test"}
          />
          <Card
            done={!!stored.motivation}
            title="Motivation"
            detail={
              stored.motivation
                ? `What drives you: ${topMot.map((s) => s.name).join(", ")}`
                : "Which rewards matter most to you at work."
            }
            href="/work-motivation-test"
            cta={stored.motivation ? "Retake the Work Motivation Test" : "Take the Work Motivation Test"}
          />
          <Card
            done={!!b5}
            title="Personality"
            detail={
              b5
                ? `Strongest traits: ${[...b5.domains]
                    .sort((x, y) => Math.abs(y.pct - 50) - Math.abs(x.pct - 50))
                    .slice(0, 2)
                    .map((d) => `${d.band === "low" ? "low" : d.band === "high" ? "high" : "balanced"} ${d.name}`)
                    .join(", ")}`
                : "Big Five traits and 30 facets. Fills in work styles if you skip that test."
            }
            href="/in-depth-personality-test"
            cta={b5 ? "Retake the In-Depth Big Five Test" : "Take the In-Depth Big Five Test"}
          />
        </ul>
        {(["interests", "workStyles", "motivation"] as Part[]).some((p) => isFlat(input, p)) && (
          <p className="m-0 text-small text-muted">
            {(["interests", "workStyles", "motivation"] as Part[])
              .filter((p) => isFlat(input, p))
              .map((p) => PART_LABEL[p])
              .join(" and ")}{" "}
            left out of the ranking: all your scores there are the same, so they cannot tell careers apart. Retaking
            that test with more varied answers will add it.
          </p>
        )}
        {stylesFromB5 && (
          <p className="m-0 text-small text-muted">
            Work styles come from your personality test because you have not taken the Work Style Test.
          </p>
        )}
      </section>

      {parts.length === 0 ? (
        <section className="rounded-lg bg-ice p-6">
          <h2 className="m-0 text-h3">Take any test to start your profile</h2>
          <p className="m-0 mt-2 text-slate">
            Results are saved only in this browser. Each test you add makes the career list below more personal. Start
            with the <Link href="/career-test">Free Career Test</Link> (about 10 minutes).
          </p>
        </section>
      ) : (
        <section aria-labelledby="cp-careers" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="cp-careers" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
              Your top 20 careers
            </h2>
            <label className="flex w-full max-w-full flex-col gap-1 text-small font-bold sm:w-auto">
              Training you are open to
              <select
                value={maxJz}
                onChange={(e) => setMaxJz(Number(e.target.value))}
                className="h-11 w-full max-w-full rounded-md border-[1.5px] border-field-border bg-white px-3 text-[16px] font-normal"
              >
                {JZ.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="m-0 max-w-[860px] text-slate">
            Ranked on {parts.map((p) => PART_LABEL[p].toLowerCase()).join(", ")}
            {parts.length < 3 ? ". Add the missing tests above for a fuller picture" : ""}. Each number shows how a
            career ranks against the 875 careers with a full page on that part (100 = best fit).
          </p>
          {loadFailed ? (
            <p className="m-0 text-muted">The career list could not load. Check your connection and reload the page.</p>
          ) : careers === null ? (
            <p className="m-0 text-muted">Loading careers…</p>
          ) : matches.length === 0 ? (
            <p className="m-0 text-muted">No careers match this training level. Try a wider choice.</p>
          ) : (
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {matches.map((c, k) => (
                <li key={c.slug}>
                  <Link
                    href={`/careers/${c.slug}`}
                    className="grid gap-2 rounded-md border-[1.5px] border-mist px-4 py-3.5 text-ink no-underline hover:border-primary md:grid-cols-[2.5rem_1fr_auto] md:items-center"
                  >
                    <span className="font-display text-[20px] font-bold text-muted tabular">{k + 1}</span>
                    <span className="flex flex-col gap-1">
                      <span className="font-bold">{c.title}</span>
                      <span className="flex flex-wrap gap-1.5 text-small">
                        {parts.map((p) => (
                          <span key={p} className="rounded-sm bg-ice px-2 py-0.5 text-slate">
                            {PART_LABEL[p]} {c.parts[p]}
                          </span>
                        ))}
                        {c.sharedStyles.length > 0 && (
                          <span className="rounded-sm bg-ice px-2 py-0.5 text-slate">
                            Uses your {c.sharedStyles.join(", ")}
                          </span>
                        )}
                        {c.strongMotivators.length > 0 && (
                          <span className="rounded-sm bg-ice px-2 py-0.5 text-slate">
                            Offers {c.strongMotivators.join(", ")}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="flex gap-4 md:flex-col md:items-end md:gap-0">
                      <span className="font-display text-[22px] font-bold tabular">{c.overall}</span>
                      <span className="text-small text-muted tabular">{money(c.median)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
          <p className="m-0 text-small text-muted">
            Overall = the average of the part scores. Data: O*NET 31.0 interests, Work Styles and Work Context; BLS OEWS
            May 2025 pay (“—” means BLS reports pay only for a broader group). A starting point, not career advice.
          </p>
          <button
            type="button"
            onClick={() => {
              clearResults();
              setStored({});
              setCareers(null);
            }}
            className="self-start text-small font-bold text-muted underline"
          >
            Delete my saved results from this browser
          </button>
        </section>
      )}
    </div>
  );
}
