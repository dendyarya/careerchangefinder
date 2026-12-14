import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Number Series Test: What Comes Next?",
  description: "A free 15-question number series test. Find the rule and choose the next number, with the rule explained for every question.",
  path: "/number-series-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Number Series Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Number Series Test" />
        <p className="m-0 text-lead">Fifteen series of numbers, each built on a rule such as adding, multiplying, squares or alternating steps. Find the rule and choose the next number.</p>
      </section>
      <AptitudeTest test={APT.series} />
      <AdSlot size="leaderboard" id="series-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "How do I find the rule?",
            a: "Look at the differences between numbers first. If they are not constant, check whether the differences themselves change steadily, whether the numbers are multiplied, or whether two rules alternate.",
          },
          {
            q: "Where are number series used?",
            a: "In many general aptitude and cognitive ability tests, and in some IQ tests.",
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
          name: "Number Series Test",
          url: `${SITE.url}/number-series-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 15,
        }}
      />
    </div>
  );
}
