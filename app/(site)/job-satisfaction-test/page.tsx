import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { JobSatisfactionTest } from "@/components/tests/JobSatisfactionTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Job Satisfaction Test: Is It Time for a Change?",
  description:
    "A free 21-question job satisfaction test. Rate seven parts of your job and see whether a new employer or a new career is more likely to help.",
  path: "/job-satisfaction-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Job Satisfaction Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Job Satisfaction Test" />
        <p className="m-0 text-lead">
          Twenty-one short statements measure how satisfied you are with seven parts of your job: the work itself, pay,
          growth, your manager, coworkers, work-life balance and job security. Your results show whether the problem is
          more likely the job or the career, and what to look at next.
        </p>
      </section>
      <JobSatisfactionTest />
      <AdSlot size="leaderboard" id="job-satisfaction-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What does the test measure?",
            a: "Seven areas that research on job satisfaction has long looked at: the work itself, pay and benefits, growth and promotion, supervision, coworkers, workload and work-life balance, and job security. Each area has three statements, one of them reversed.",
          },
          {
            q: "Is this a validated job satisfaction survey?",
            a: "No. Validated surveys such as the Job Satisfaction Survey (Spector) or the Job Descriptive Index are used in research and by employers. We wrote our own 21 statements for self-reflection, and our test has not been validated.",
          },
          {
            q: "Should I change careers or just change jobs?",
            a: "It depends on what is wrong. Low scores on your manager, coworkers or job security usually point to the workplace, which a new employer can fix. A low score on the work itself points to the career. Pay, growth and balance can go either way.",
          },
          {
            q: "Is my result private?",
            a: "Yes. Your answers stay in your browser and are never sent to us. Your employer cannot see them.",
          },
          {
            q: "Is this a hiring or HR test?",
            a: "No. It is a free self-reflection tool for individuals.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated). Areas based on common facets in job satisfaction
        research. Links go to our own career tools and guides.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Job Satisfaction Test",
          url: `${SITE.url}/job-satisfaction-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 21,
        }}
      />
    </div>
  );
}
