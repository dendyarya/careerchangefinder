import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Critical Thinking Test with Answers",
  description: "A free 10-question critical thinking test. Spot assumptions, weak arguments and what really follows from the facts, with every answer explained.",
  path: "/critical-thinking-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Critical Thinking Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Critical Thinking Test" />
        <p className="m-0 text-lead">Ten questions on assumptions, inferences, causes and the strength of arguments, using everyday workplace examples. Critical thinking tests are used for graduate, management and legal roles.</p>
      </section>
      <AptitudeTest test={APT.critical} />
      <AdSlot size="leaderboard" id="critical-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What does critical thinking involve?",
            a: "Separating what is stated from what is assumed, noticing when a link between two things is not proof that one causes the other, and judging whether evidence really supports a conclusion.",
          },
          {
            q: "Is this the Watson-Glaser test?",
            a: "No. The Watson-Glaser Critical Thinking Appraisal is a commercial test. We wrote our own questions on similar skills.",
          },
          {
            q: "How is my score calculated?",
            a: "One point for each correct answer. We show your raw score and the time you took. The test has not been normed, so the score is not an IQ, a percentile or a pass or fail.",
          },
          {
            q: "Is this an official or employer test?",
            a: "No. It is a free practice test with our own questions, written to resemble common aptitude test formats. Use it to get familiar with the question types, not to predict your result on a specific employer test.",
          },
          {
            q: "Which careers are shown with my result?",
            a: "Careers where O*NET rates the related skills as most important, as percentiles across 875 careers. The list is the same for every score; it shows where this kind of thinking is used most, not a prediction from your result.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own practice questions; not validated or normed). Answers to generated
        questions are computed and checked in code. Career links: O*NET 31.0 Skills, Work Context and Interests
        (USDOL/ETA, CC BY 4.0). Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Critical Thinking Test",
          url: `${SITE.url}/critical-thinking-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 10,
        }}
      />
    </div>
  );
}
