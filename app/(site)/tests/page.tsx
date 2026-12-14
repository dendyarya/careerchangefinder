import { LinkGrid } from "@/components/listing/LinkGrid";
import { Breadcrumbs, H2, PageTitle, SourcesBox } from "@/components/page/Common";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Career, Personality and College Tests",
  description:
    "Free tests, no sign-up: career, Big Five, 16 types, DISC, Enneagram, values, skills and job satisfaction tests, plus aptitude and reasoning practice tests.",
  path: "/tests",
});

const GROUPS = [
  {
    id: "career",
    title: "Career tests",
    links: [
      { href: "/career-test", label: "Free Career Test (O*NET Interest Profiler)" },
      { href: "/career-change/quiz", label: "Career Change Quiz" },
      { href: "/career-profile", label: "Your Career Profile (all results combined)" },
      { href: "/transferable-skills", label: "Transferable Skills Finder" },
      { href: "/skills-assessment-test", label: "Skills Assessment Test (25 O*NET skills)" },
      { href: "/personal-values-test", label: "Personal Values Test" },
      { href: "/job-satisfaction-test", label: "Job Satisfaction Test" },
      { href: "/learning-style-test", label: "Learning Style Test" },
    ],
  },
  { id: "college", title: "College tests", links: [{ href: "/college-major-quiz", label: "College Major Quiz" }] },
  {
    id: "personality",
    title: "Personality and work style tests",
    links: [
      { href: "/big-five-personality-test", label: "Big Five Personality Test (50 questions)" },
      { href: "/in-depth-personality-test", label: "In-Depth Big Five Test (120 questions, 30 facets)" },
      { href: "/16-types-personality-test", label: "16 Types Personality Test" },
      { href: "/disc-personality-test", label: "DISC Personality Test" },
      { href: "/enneagram-test", label: "Enneagram Test" },
      { href: "/emotional-intelligence-test", label: "Emotional Intelligence Test (EQ)" },
      { href: "/work-style-test", label: "Work Style Test" },
      { href: "/work-motivation-test", label: "Work Motivation Test" },
    ],
  },
  {
    id: "team",
    title: "Leadership, communication and teamwork tests",
    links: [
      { href: "/leadership-style-test", label: "Leadership Style Test" },
      { href: "/communication-style-test", label: "Communication Style Test" },
      { href: "/conflict-style-test", label: "Conflict Style Test" },
      { href: "/team-role-test", label: "Team Role Test" },
    ],
  },
  {
    id: "aptitude",
    title: "Aptitude and reasoning practice tests",
    links: [
      { href: "/reasoning-test", label: "General Reasoning Test (not an IQ test)" },
      { href: "/numerical-reasoning-test", label: "Numerical Reasoning Test" },
      { href: "/verbal-reasoning-test", label: "Verbal Reasoning Test" },
      { href: "/logical-reasoning-test", label: "Logical Reasoning Test" },
      { href: "/critical-thinking-test", label: "Critical Thinking Test" },
      { href: "/number-series-test", label: "Number Series Test" },
      { href: "/abstract-reasoning-test", label: "Abstract Reasoning Test" },
      { href: "/spatial-reasoning-test", label: "Spatial Reasoning Test" },
      { href: "/diagrammatic-reasoning-test", label: "Diagrammatic Reasoning Test" },
      { href: "/mechanical-reasoning-test", label: "Mechanical Reasoning Test" },
      { href: "/error-checking-test", label: "Error Checking Test" },
      { href: "/situational-judgement-test", label: "Situational Judgement Test" },
    ],
  },
  {
    id: "results",
    title: "Test results explained",
    links: [
      { href: "/tests/results/holland-codes", label: "Holland Codes Explained" },
      { href: "/tests/results/big-five", label: "Big Five Traits Explained" },
    ],
  },
];

export default function TestsHub() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-12 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="career tests" />
        <p className="m-0 text-lead">
          All tests are free, need no sign-up and run in your browser. Your answers are never sent to us; results are
          saved only in your browser for your Career Profile.
        </p>
      </section>
      {GROUPS.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`h-${g.id}`} className="flex scroll-mt-6 flex-col gap-5">
          <H2 id={`h-${g.id}`}>{g.title}</H2>
          <LinkGrid links={g.links} />
        </section>
      ))}
      <SourcesBox>
        The career test uses the O*NET Interest Profiler Short Form (USDOL/ETA, CC BY-ND 4.0, used unchanged). The Big
        Five tests use public-domain IPIP items (50 and 120 items). The Work Style, Work Motivation, Leadership,
        Communication, Conflict and Team Role tests use our own statements. Career data: O*NET 31.0 (CC BY 4.0) and BLS
        OEWS May 2025.
      </SourcesBox>
    </div>
  );
}
