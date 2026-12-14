import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free DISC Personality Test: Find Your DISC Style",
  description:
    "A free 24-question DISC personality test. See your Dominance, Influence, Steadiness and Conscientiousness scores and careers that suit your style.",
  path: "/disc-personality-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "DISC Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="DISC Personality Test" />
        <p className="m-0 text-lead">
          Twenty-four short statements show how much you lean on each of the four DISC styles: Dominance, Influence,
          Steadiness and Conscientiousness. Your results link to careers whose daily work rewards your strongest styles,
          based on O*NET data.
        </p>
      </section>
      <StyleTest id="disc" hashKey="d" />
      <AdSlot size="leaderboard" id="disc-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What does DISC stand for?",
            a: "Dominance (direct, results-focused), Influence (outgoing, persuasive), Steadiness (patient, dependable) and Conscientiousness (careful, analytical). The four-part model comes from psychologist William Moulton Marston's 1928 book Emotions of Normal People.",
          },
          {
            q: "Is this the official DiSC assessment?",
            a: "No. DiSC (with a small i) is a trademark of John Wiley & Sons, and their assessments are commercial products. We wrote our own 24 statements, six for each style, based on the public DISC model. Our test has not been scientifically validated.",
          },
          {
            q: "How are careers matched?",
            a: "Each style is linked to official O*NET 31.0 data. Dominance uses the skills Management of Personnel Resources and Judgment and Decision Making, plus how much a job involves leading others and competition. Influence uses Persuasion, dealing with the public, contact with others and Enterprising interests. Steadiness uses Service Orientation, Social interests, low competition and a regular schedule. Conscientiousness uses Quality Control Analysis, Systems Evaluation and Conventional and Investigative interests.",
          },
          {
            q: "Is one DISC style better than another?",
            a: "No. Every style has strengths and blind spots, and most people use a blend. The test shows which styles come most naturally to you.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool and should not be used to make hiring decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated), based on the public DISC model of William Moulton
        Marston (1928). Career links: O*NET 31.0 Skills, Work Context and Interests (USDOL/ETA, CC BY 4.0), as
        percentiles across careers. Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "DISC Personality Test",
          url: `${SITE.url}/disc-personality-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 24,
        }}
      />
    </div>
  );
}
