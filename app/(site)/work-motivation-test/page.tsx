import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { WorkMotivationTest } from "@/components/tests/WorkMotivationTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Work Motivation Test: What Drives You at Work",
  description:
    "A free 24-question work motivation and values test. Find out what drives you, such as independence, helping people or pay, and careers that offer it.",
  path: "/work-motivation-test",
});

export default function WorkMotivationTestPage() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Work Motivation Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Work Motivation Test" />
        <p className="m-0 text-lead">
          Rate 24 things a job can give you. See which of eight motivators matter most to you, such as independence,
          helping people, stability or pay, and careers that offer more of them, based on U.S. government data.
        </p>
      </section>
      <WorkMotivationTest />
      <AdSlot size="leaderboard" id="wm-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "Where do the questions come from?",
            a: "We wrote the 24 statements ourselves, three for each of eight motivators. The test has not been scientifically validated. Use it to think about what you want from your next job.",
          },
          {
            q: "How are careers matched?",
            a: "Each motivator is linked to U.S. government data: Independence to O*NET’s Freedom to Make Decisions, Leading others to Coordinate or Lead Others, Helping people and Creativity to the O*NET Social and Artistic interest scores, Earnings to BLS median pay, Stability to regular schedules and the share of workers who work more than 40 hours, Variety to how often tasks repeat, and Working with people to Contact With Others. Each career gets a percentile for each motivator, and the fit is an average that gives the most weight to what you rated highest.",
          },
          {
            q: "Does a low score mean I should avoid careers with it?",
            a: "No. A low score means it matters less to you, so it barely counts in the fit. It never pushes a career down.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool. It should not be used to make hiring decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated). Career data: O*NET 31.0 Work Context and Interests
        (USDOL/ETA, CC BY 4.0). Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Work Motivation Test",
          url: `${SITE.url}/work-motivation-test`,
          about: "Work values and motivation",
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 24,
        }}
      />
    </div>
  );
}
