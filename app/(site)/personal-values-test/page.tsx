import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Personal Values Test: What Matters Most to You?",
  description:
    "A free 30-question personal values test. Rank the ten basic human values in your life and see careers that fit what matters most to you.",
  path: "/personal-values-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Personal Values Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Personal Values Test" />
        <p className="m-0 text-lead">
          Thirty short statements show how much each of ten basic human values matters to you, from self-direction and
          security to achievement and caring for others. Your results link to careers whose daily work fits your top
          values, based on O*NET data.
        </p>
      </section>
      <StyleTest id="values" hashKey="v" />
      <AdSlot size="leaderboard" id="personal-values-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What are the ten basic values?",
            a: "Self-direction, stimulation, enjoyment (often called hedonism), achievement, power, security, conformity, tradition, benevolence and universalism. The ten values come from psychologist Shalom Schwartz's theory of basic human values (1992), which has been studied in dozens of countries.",
          },
          {
            q: "Is this the Schwartz Portrait Values Questionnaire?",
            a: "No. We wrote our own 30 statements, three for each value, based on Schwartz's published theory. Our test has not been scientifically validated.",
          },
          {
            q: "How are careers matched?",
            a: "Each value is linked to official O*NET 31.0 data. Self-direction uses freedom to make decisions and Artistic and Investigative interests. Security uses a regular schedule and low exposure to hazards. Power uses leading others and managing people and money. Benevolence uses Social interests and Service Orientation. The full list is under How careers are matched in your results.",
          },
          {
            q: "Why do my values matter for a career change?",
            a: "People are more satisfied when their work fits what they care about. If security matters most to you, a risky startup may wear you down; if self-direction matters most, a tightly scripted job may feel like a cage.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool and should not be used to make hiring decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated), based on Shalom Schwartz&apos;s theory of basic human
        values (1992). Career links: O*NET 31.0 Skills, Work Context, Work Styles and Interests (USDOL/ETA, CC BY 4.0),
        as percentiles across careers. Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Personal Values Test",
          url: `${SITE.url}/personal-values-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 30,
        }}
      />
    </div>
  );
}
