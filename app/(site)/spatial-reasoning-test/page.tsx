import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Spatial Reasoning Test: Rotate the Shape",
  description: "A free 10-question spatial reasoning test. Find the shape that is turned, not flipped, and practice mental rotation.",
  path: "/spatial-reasoning-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Spatial Reasoning Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Spatial Reasoning Test" />
        <p className="m-0 text-lead">Ten shapes made of squares. Each time, three options are mirror images and only one is the same shape turned around. Spatial reasoning matters in careers such as engineering, architecture, design and the skilled trades.</p>
      </section>
      <AptitudeTest test={APT.spatial} />
      <AdSlot size="leaderboard" id="spatial-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "How do I tell a rotation from a mirror image?",
            a: "Pick a distinctive part of the shape, such as a step or an arm, and follow it as you turn the shape in your mind. If you would have to flip the shape over to match, it is a mirror image.",
          },
          {
            q: "Which careers use spatial reasoning?",
            a: "Careers that involve designing or installing physical things, such as drafters, engineers, electricians and machinists; see the career list in your results.",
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
          name: "Spatial Reasoning Test",
          url: `${SITE.url}/spatial-reasoning-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 10,
        }}
      />
    </div>
  );
}
