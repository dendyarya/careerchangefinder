import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free General Reasoning Test (20 Questions)",
  description: "A free 20-question general reasoning test: number series, figure patterns, word analogies and logic puzzles, with answers explained. Not an IQ test.",
  path: "/reasoning-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "General Reasoning Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="General Reasoning Test" />
        <p className="m-0 text-lead">Twenty questions mix number series, figure patterns, word analogies and logic puzzles, the kinds of reasoning found in IQ and aptitude tests. You get your score and a full explanation for every answer.</p>
      </section>
      <AptitudeTest test={APT.reasoning} />
      <AdSlot size="leaderboard" id="reasoning-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "Is this an IQ test?",
            a: "No. An IQ score compares you with a large, representative group of people who took the same test under the same conditions. Our questions have not been normed that way, so we show your raw score (for example 15 of 20) and never an IQ number. Be wary of free online tests that promise an exact IQ.",
          },
          {
            q: "What does the test cover?",
            a: "Five number series, five figure patterns, five word analogies, three ordering puzzles and two syllogisms. These are common question types in general reasoning and cognitive ability tests used by some employers.",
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
          name: "General Reasoning Test",
          url: `${SITE.url}/reasoning-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 20,
        }}
      />
    </div>
  );
}
