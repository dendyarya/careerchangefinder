import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Logical Reasoning Test: Puzzles and Syllogisms",
  description: "A free 12-question logical reasoning test with ordering puzzles and syllogisms. Work out what must be true, with every answer explained.",
  path: "/logical-reasoning-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Logical Reasoning Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Logical Reasoning Test" />
        <p className="m-0 text-lead">Twelve questions: eight ordering puzzles, where you work out a finishing order from clues, and four syllogisms, where you decide what must follow from two statements. Every puzzle has exactly one answer.</p>
      </section>
      <AptitudeTest test={APT.logical} />
      <AdSlot size="leaderboard" id="logical-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "How do I solve ordering puzzles?",
            a: "Start with the strongest clues, such as directly ahead of, and sketch the order as you go. Then place the remaining people with the weaker clues. Each puzzle has been checked by a computer to have exactly one solution.",
          },
          {
            q: "What is a syllogism?",
            a: "Two statements followed by a conclusion, such as All managers attend the meeting; Pat attends the meeting. The skill is to accept only what must follow, not what might be true.",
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
          name: "Logical Reasoning Test",
          url: `${SITE.url}/logical-reasoning-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 12,
        }}
      />
    </div>
  );
}
