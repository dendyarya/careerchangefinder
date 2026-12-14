import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Emotional Intelligence Test (EQ Test)",
  description:
    "A free 20-question emotional intelligence test. See your self-awareness, self-management, social awareness and relationship skills, and careers that use them.",
  path: "/emotional-intelligence-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Emotional Intelligence Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Emotional Intelligence Test" />
        <p className="m-0 text-lead">
          Twenty short statements look at four areas of emotional intelligence: knowing your feelings, managing them,
          reading other people and handling relationships. Your results link to careers that use your strongest areas
          every day, based on O*NET data.
        </p>
      </section>
      <StyleTest id="emotional" hashKey="q" />
      <AdSlot size="leaderboard" id="emotional-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What is emotional intelligence?",
            a: "Emotional intelligence (EI, often called EQ) is the ability to notice, understand and manage emotions, your own and other people's. The idea was introduced by psychologists Peter Salovey and John Mayer in 1990 and made popular by Daniel Goleman. This test uses four widely used areas: self-awareness, self-management, social awareness and relationship management.",
          },
          {
            q: "Is this a validated EQ test?",
            a: "No. This is a short self-report test with our own 20 statements, five per area, and it has not been scientifically validated. Ability tests such as the MSCEIT measure emotional intelligence with tasks rather than self-ratings and are commercial. Self-report scores show how you see yourself, which can differ from how others see you.",
          },
          {
            q: "How are careers matched?",
            a: "Each area is linked to official O*NET 31.0 data. Self-awareness uses Artistic and Social interests and Judgment and Decision Making. Self-management uses time pressure, exposure to hazards and the work styles Stress Tolerance and Self-Control. Social awareness uses Social Perceptiveness, Service Orientation and the work styles Cooperation and Empathy. Relationship management uses Coordination, Negotiation, Persuasion and contact with others.",
          },
          {
            q: "Can emotional intelligence be improved?",
            a: "Yes. Unlike many personality traits, emotional skills respond to practice: naming your feelings, pausing before you react, asking questions and listening closely all help.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool and should not be used to make hiring decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated), using the four-area model of emotional intelligence
        (Salovey and Mayer, 1990; Goleman). Career links: O*NET 31.0 Skills, Work Context, Work Styles and Interests
        (USDOL/ETA, CC BY 4.0), as percentiles across careers. Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Emotional Intelligence Test",
          url: `${SITE.url}/emotional-intelligence-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 20,
        }}
      />
    </div>
  );
}
