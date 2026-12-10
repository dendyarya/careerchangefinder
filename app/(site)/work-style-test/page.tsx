import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { WorkStyleTest } from "@/components/tests/WorkStyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Work Style Test: How You Like to Work",
  description:
    "A free 30-question work style test. See your top work styles, such as Attention to Detail or Leadership, and careers that rely on them. No sign-up.",
  path: "/work-style-test",
});

export default function WorkStyleTestPage() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Work Style Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Work Style Test" />
        <p className="m-0 text-lead">
          Thirty short statements measure ten work styles, from Attention to Detail to Stress Tolerance. Your results
          link to careers where your strongest styles are among the ones that matter most, according to O*NET.
        </p>
      </section>
      <WorkStyleTest />
      <AdSlot size="leaderboard" id="ws-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What is a work style?",
            a: "Work styles are habits and personal traits that affect how well someone does a job, such as staying calm under pressure or paying close attention to detail. The U.S. Department of Labor’s O*NET database rates how important each style is for every career. This test uses ten of the O*NET 31.0 Work Styles.",
          },
          {
            q: "Where do the questions come from?",
            a: "We wrote the 30 statements ourselves, three for each style. One statement per style points the other way and is scored in reverse. The test has not been scientifically validated. Use it to reflect, not as a measurement.",
          },
          {
            q: "How are careers matched?",
            a: "O*NET lists the five most important work styles for each career. A career moves up when it lists styles you scored high on, and down when it lists styles you scored low on. Styles that few careers list, such as Leadership Orientation, count more than common ones, such as Attention to Detail.",
          },
          {
            q: "How is this different from the Big Five test?",
            a: "The Big Five test measures broad personality traits with public-domain IPIP statements. This test asks directly about behavior at work and links to careers through O*NET Work Styles.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool. It should not be used to make hiring or promotion decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated). Work style names and career links: O*NET 31.0 Work
        Styles (USDOL/ETA, CC BY 4.0). Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Work Style Test",
          url: `${SITE.url}/work-style-test`,
          about: "Work styles and careers",
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 30,
        }}
      />
    </div>
  );
}
