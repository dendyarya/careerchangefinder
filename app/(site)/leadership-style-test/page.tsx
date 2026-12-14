import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Leadership Style Test: How Do You Lead?",
  description:
    "A free 12-question leadership style test. Find out if you lead by directing, coaching, collaborating or inspiring, and careers that suit your style.",
  path: "/leadership-style-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Leadership Style Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Leadership Style Test" />
        <p className="m-0 text-lead">
          Twelve short statements show how you prefer to lead: by directing, coaching, collaborating or inspiring. Your
          results link to careers where those styles matter most, based on O*NET skill and work context data.
        </p>
      </section>
      <StyleTest id="leadership" hashKey="l" />
      <AdSlot size="leaderboard" id="leadership-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What are the four leadership styles?",
            a: "Directing means setting a clear course and making the final call. Coaching means helping people improve through teaching and feedback. Collaborating means bringing people together and deciding as a group. Inspiring means selling a vision and getting people excited about a goal. Most good leaders switch between them depending on the situation.",
          },
          {
            q: "Where do the questions come from?",
            a: "We wrote the 12 statements ourselves, three for each style. One statement per style points the other way and is scored in reverse. The test has not been scientifically validated, so use it to reflect rather than as a measurement.",
          },
          {
            q: "How are careers matched?",
            a: "Each style is linked to official O*NET 31.0 data for about 900 careers. Directing uses the skills Management of Personnel Resources and Judgment and Decision Making and how often a job coordinates or leads others. Coaching uses the skill Instructing, Social interests and Social Perceptiveness. Collaborating uses Coordination, Time Management and contact with others. Inspiring uses Persuasion, Enterprising interests and the level of competition.",
          },
          {
            q: "Do I need a management job to lead?",
            a: "No. Many careers reward leadership without a manager title, such as teaching, nursing supervision, project work or running a crew. The career list shows jobs where your strongest styles are used most, at every level of training.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool and should not be used to make hiring or promotion decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated). Career links: O*NET 31.0 Skills, Work Context and
        Interests (USDOL/ETA, CC BY 4.0), as percentiles across careers. Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Leadership Style Test",
          url: `${SITE.url}/leadership-style-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 12,
        }}
      />
    </div>
  );
}
