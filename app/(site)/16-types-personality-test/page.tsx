import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { TypeTest } from "@/components/tests/TypeTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free 16 Types Personality Test: Find Your 4-Letter Type",
  description:
    "A free 32-question 16 types personality test. Find your four-letter type from Jung's preference pairs, how strongly you lean, and careers that suit you.",
  path: "/16-types-personality-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "16 Types Personality Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="16 Types Personality Test" />
        <p className="m-0 text-lead">
          Thirty-two short statements place you on four preference pairs from Carl Jung&apos;s theory of psychological types:
          Extraversion or Introversion, Sensing or Intuition, Thinking or Feeling, Judging or Perceiving. You get a
          four-letter type, how strongly you lean on each pair and careers that suit you, based on O*NET data.
        </p>
      </section>
      <TypeTest />
      <AdSlot size="leaderboard" id="16-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What are the 16 types?",
            a: "Four pairs, two choices each, make 16 combinations such as ENTJ or ISFP. E or I: where you get your energy. S or N: how you take in information. T or F: how you make decisions. J or P: how you deal with the outside world. The pairs come from Carl Jung's Psychological Types (1921).",
          },
          {
            q: "Is this the MBTI?",
            a: "No. The Myers-Briggs Type Indicator (MBTI) is a commercial, trademarked assessment. We wrote our own 32 statements, eight per pair, and our test has not been scientifically validated. We also show how strongly you lean on each pair, because many people sit near the middle.",
          },
          {
            q: "Why does my type change when I retake the test?",
            a: "Type tests force a choice between two sides even when you sit close to the middle. Research on type tests has found that many people get a different type on a retest. A borderline result (shown on your results) means both letters may fit. For a more reliable picture, try our In-Depth Big Five test.",
          },
          {
            q: "How are careers matched?",
            a: "Each side is linked to official O*NET 31.0 data. For example, Extraversion uses contact with others and dealing with the public, Introversion the opposite. Sensing uses Realistic and Conventional interests; Intuition uses Artistic and Investigative interests. Thinking uses analysis skills; Feeling uses Social Perceptiveness and Service Orientation. Judging uses Time Management and a regular schedule; Perceiving uses freedom to make decisions and varied tasks. Only the side you lean toward counts.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool and should not be used to make hiring decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated), based on the preference pairs in Carl Jung&apos;s
        Psychological Types (1921). Not affiliated with the Myers-Briggs Type Indicator. Career links: O*NET 31.0
        Skills, Work Context, Work Styles and Interests (USDOL/ETA, CC BY 4.0), as percentiles across careers. Pay: BLS
        OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "16 Types Personality Test",
          url: `${SITE.url}/16-types-personality-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 32,
        }}
      />
    </div>
  );
}
