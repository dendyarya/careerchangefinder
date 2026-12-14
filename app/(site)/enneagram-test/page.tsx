import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Enneagram Test: Find Your Type and Wing",
  description:
    "A free 36-question Enneagram test. See your scores for all nine types, your likely type and wing, and careers that suit your type.",
  path: "/enneagram-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Enneagram Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Enneagram Test" />
        <p className="m-0 text-lead">
          Thirty-six short statements, four for each of the nine Enneagram types, show which type sounds most like you
          and your likely wing. Your results link to careers whose daily work suits your type, based on O*NET data.
        </p>
      </section>
      <StyleTest id="enneagram" hashKey="e" />
      <AdSlot size="leaderboard" id="enneagram-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What are the nine Enneagram types?",
            a: "In our wording: 1 The Improver (principled, orderly), 2 The Giver (caring, helpful), 3 The Performer (driven, image-aware), 4 The Original (expressive, sensitive), 5 The Observer (curious, private), 6 The Guardian (loyal, cautious), 7 The Explorer (upbeat, spontaneous), 8 The Driver (assertive, protective) and 9 The Harmonizer (easygoing, peace-seeking).",
          },
          {
            q: "What is a wing?",
            a: "Each type sits on a circle between two neighbors; type 1 sits between 9 and 2. Your wing is the neighbor you score higher on, written like 1w9. It adds some of that type's flavor to your main type.",
          },
          {
            q: "Is this the RHETI or an official Enneagram test?",
            a: "No. There is no single official Enneagram test, and well-known ones such as the RHETI are commercial. We wrote our own 36 statements and our own type names. The Enneagram is popular but has limited scientific support, and our test has not been validated. For a research-backed model, try our In-Depth Big Five test.",
          },
          {
            q: "How are careers matched?",
            a: "Each type is linked to official O*NET 31.0 data. For example, The Improver uses Quality Control Analysis, Judgment and Decision Making and Conventional interests; The Giver uses Service Orientation, Social Perceptiveness and Social interests; The Observer uses Investigative interests, Complex Problem Solving and less contact with others. The full list is under How careers are matched in your results.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool and should not be used to make hiring decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions and type names: Career Change Finder (our own, not validated). Career links: O*NET 31.0 Skills, Work
        Context and Interests (USDOL/ETA, CC BY 4.0), as percentiles across careers. Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Enneagram Test",
          url: `${SITE.url}/enneagram-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 36,
        }}
      />
    </div>
  );
}
