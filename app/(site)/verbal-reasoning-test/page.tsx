import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Verbal Reasoning Test: True, False, Cannot Say",
  description: "A free 12-question verbal reasoning test. Read short passages about work and careers and decide if statements are true, false or cannot say.",
  path: "/verbal-reasoning-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Verbal Reasoning Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Verbal Reasoning Test" />
        <p className="m-0 text-lead">Twelve statements about three short passages on work and careers. Decide whether each statement is true, false or cannot be told from the passage alone, the format used in many employer verbal tests.</p>
      </section>
      <AptitudeTest test={APT.verbal} />
      <AdSlot size="leaderboard" id="verbal-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What is the difference between False and Cannot say?",
            a: "False means the passage says the opposite. Cannot say means the passage does not give enough information either way, even if the statement sounds likely to be true in real life.",
          },
          {
            q: "Should I use my own knowledge?",
            a: "No. Answer only from the passage. That is the most common mistake in verbal reasoning tests.",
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
          name: "Verbal Reasoning Test",
          url: `${SITE.url}/verbal-reasoning-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 12,
        }}
      />
    </div>
  );
}
