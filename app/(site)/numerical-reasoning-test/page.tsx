import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Numerical Reasoning Test with Answers",
  description: "A free 12-question numerical reasoning test: percentages, ratios, averages and totals from tables, with every answer explained.",
  path: "/numerical-reasoning-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Numerical Reasoning Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Numerical Reasoning Test" />
        <p className="m-0 text-lead">Twelve questions ask you to read tables and work out percentages, changes, averages, ratios and totals, as in the numerical tests used in many job applications. A calculator is allowed.</p>
      </section>
      <AptitudeTest test={APT.numerical} />
      <AdSlot size="leaderboard" id="numerical-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "Can I use a calculator?",
            a: "Yes. Most employer numerical tests allow a calculator; what they test is choosing the right calculation from the data.",
          },
          {
            q: "How can I get better at numerical reasoning?",
            a: "Practice percentage change ((new \u2212 old) \u00f7 old), percentages of a total, averages and ratios, and read the table caption and units before you calculate. Many wrong answers come from using the wrong row or year.",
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
          name: "Numerical Reasoning Test",
          url: `${SITE.url}/numerical-reasoning-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 12,
        }}
      />
    </div>
  );
}
