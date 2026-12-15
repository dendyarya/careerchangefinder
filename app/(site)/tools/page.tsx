import Link from "next/link";
import { Breadcrumbs, PageTitle, SourcesBox } from "@/components/page/Common";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Career Tools and Salary Calculators",
  description:
    "Free career change tools and salary calculators built on official BLS and O*NET data: salary checker, salary to hourly, resume skills, transferable skills.",
  path: "/tools",
});

const GROUPS: { title: string; tools: { href: string; name: string; text: string }[] }[] = [
  {
    title: "Pay and salary",
    tools: [
      {
        href: "/am-i-underpaid",
        name: "Am I Underpaid?",
        text: "Compare your pay with BLS wages for your job in your state and see your percentile.",
      },
      {
        href: "/cost-of-living-calculator",
        name: "Cost of Living Calculator",
        text: "What salary you need in another state, from official BEA price levels, plus pay for your job.",
      },
      {
        href: "/salary-to-hourly-calculator",
        name: "Salary to Hourly Calculator",
        text: "Convert yearly salary and hourly pay both ways, with weekly, biweekly and monthly pay.",
      },
      {
        href: "/raise-calculator",
        name: "Raise Calculator",
        text: "New pay after a raise, the % between two salaries, and whether it beats inflation.",
      },
      {
        href: "/overtime-calculator",
        name: "Overtime Calculator",
        text: "Time and a half and double time pay for the hours you worked this week.",
      },
      {
        href: "/job-offer-calculator",
        name: "Job Offer Comparison",
        text: "Two offers side by side: pay, bonus, 401(k) match, health costs, PTO and commute.",
      },
      {
        href: "/careers/salary/high-paying",
        name: "High-Paying Jobs",
        text: "The best-paid careers by national median pay, from BLS May 2025 data.",
      },
    ],
  },
  {
    title: "Changing careers",
    tools: [
      {
        href: "/career-change/tool",
        name: "Career Change Tool",
        text: "Enter your current job and see careers that use your skills, with pay and training.",
      },
      {
        href: "/career-change-calculator",
        name: "Career Change Calculator",
        text: "When retraining pays off: training cost and time vs. staying put, with BLS pay.",
      },
      {
        href: "/transferable-skills",
        name: "Transferable Skills Finder",
        text: "See which skills carry over from one job to another and which to build.",
      },
      {
        href: "/jobs-similar-to",
        name: "Jobs Similar To…",
        text: "Find jobs most like the one you have, based on O*NET work profiles.",
      },
      {
        href: "/career-change/quiz",
        name: "Career Change Quiz",
        text: "Are you ready to change careers? A short quiz with a practical plan.",
      },
    ],
  },
  {
    title: "Job search",
    tools: [
      {
        href: "/resume-skills",
        name: "Resume Skills Finder",
        text: "The skills, knowledge and duties to put on your resume for any job, from O*NET.",
      },
      {
        href: "/skills-assessment-test",
        name: "Skills Assessment Test",
        text: "Rate yourself on 25 O*NET skills and see careers that use your strongest ones.",
      },
      {
        href: "/tests",
        name: "All free tests",
        text: "Career, personality and aptitude tests, all free with no sign-up.",
      },
    ],
  },
];

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tools" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free Career " highlight="Tools" />
        <p className="m-0 text-lead">
          Calculators and tools for comparing pay, changing careers and job hunting. All free, no sign-up, and built on
          official data from the Bureau of Labor Statistics and the O*NET database.
        </p>
      </section>
      {GROUPS.map((g) => (
        <section key={g.title} className="flex flex-col gap-4">
          <h2 className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">{g.title}</h2>
          <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-3">
            {g.tools.map((t) => (
              <li key={t.href}>
                <Link
                  href={t.href}
                  className="flex h-full flex-col gap-2 rounded-lg border-[1.5px] border-mist p-6 text-ink no-underline hover:border-primary hover:text-ink"
                >
                  <span className="font-display text-[20px] font-bold">{t.name}</span>
                  <span className="text-muted">{t.text}</span>
                  <span className="mt-auto font-extrabold text-primary">Open →</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <SourcesBox>
        Pay: BLS Occupational Employment and Wage Statistics, May 2025. Skills and job profiles: O*NET 31.0 Database
        (USDOL/ETA, CC BY 4.0).
      </SourcesBox>
    </div>
  );
}
