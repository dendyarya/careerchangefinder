import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Diagrammatic Reasoning Test",
  description: "A free 10-question diagrammatic reasoning test. Follow a process of symbols that change a word step by step, with every step explained.",
  path: "/diagrammatic-reasoning-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Diagrammatic Reasoning Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Diagrammatic Reasoning Test" />
        <p className="m-0 text-lead">Ten process diagrams: a word passes through boxes, and each symbol changes it, by reversing it, moving a letter or shifting letters in the alphabet. Work out what comes out at the end.</p>
      </section>
      <AptitudeTest test={APT.diagrammatic} />
      <AdSlot size="leaderboard" id="diagrammatic-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "Is this like real diagrammatic tests?",
            a: "Employer diagrammatic tests often make you work out what each symbol does from examples. Here the rules are given, so you can practice following a process accurately, which is the core skill.",
          },
          {
            q: "Which careers use this kind of thinking?",
            a: "Work that follows and designs step-by-step processes, such as programming, systems analysis and operations; see the career list in your results.",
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
          name: "Diagrammatic Reasoning Test",
          url: `${SITE.url}/diagrammatic-reasoning-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 10,
        }}
      />
    </div>
  );
}
