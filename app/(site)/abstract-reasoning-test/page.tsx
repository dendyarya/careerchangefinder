import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Abstract Reasoning Test: Figure Patterns",
  description: "A free 12-question abstract reasoning test. Spot the pattern in a series of figures and choose what comes next. No words or numbers needed.",
  path: "/abstract-reasoning-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Abstract Reasoning Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Abstract Reasoning Test" />
        <p className="m-0 text-lead">Twelve series of figures change by rules: shapes turn, markers move, dots are added and fills alternate. Spot the rules and choose the figure that comes next. Abstract tests use no language, so they are often called culture-fair.</p>
      </section>
      <AptitudeTest test={APT.abstract} />
      <AdSlot size="leaderboard" id="abstract-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What should I look for?",
            a: "Check one feature at a time: the shape, its rotation, the fill, the number of dots and the position of the small square. Usually two features change at once.",
          },
          {
            q: "Is this a culture-fair IQ test?",
            a: "It uses the same kind of language-free questions, but it is a practice test without norms, so it gives a raw score, not an IQ.",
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
          name: "Abstract Reasoning Test",
          url: `${SITE.url}/abstract-reasoning-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 12,
        }}
      />
    </div>
  );
}
