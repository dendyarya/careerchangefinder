import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Situational Judgement Test with Answers",
  description: "A free 8-question situational judgement test. Choose the most effective response to common workplace situations, with our reasoning.",
  path: "/situational-judgement-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Situational Judgement Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Situational Judgement Test" />
        <p className="m-0 text-lead">Eight common workplace situations, from a coworker&apos;s mistake to an angry customer. Choose the response you think is most effective, then compare with our recommended answer and the reasoning behind it.</p>
      </section>
      <AptitudeTest test={APT.sjt} />
      <AdSlot size="leaderboard" id="sjt-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "Are there right answers in a situational judgement test?",
            a: "Employers score their tests against what works best in their own organization, so answers can vary. Our recommended answers follow widely shared principles: communicate early, take ownership, stay respectful and focus on solving the problem.",
          },
          {
            q: "Where are these tests used?",
            a: "Many employers and public services use situational judgement tests in hiring, especially for customer service, graduate, health care and law enforcement roles.",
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
          name: "Situational Judgement Test",
          url: `${SITE.url}/situational-judgement-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 8,
        }}
      />
    </div>
  );
}
