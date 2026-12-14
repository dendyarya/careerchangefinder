import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Conflict Style Test: How Do You Handle Conflict?",
  description:
    "A free 15-question conflict style test. See if you tend to compete, collaborate, compromise, accommodate or avoid, and careers that suit your style.",
  path: "/conflict-style-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Conflict Style Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Conflict Style Test" />
        <p className="m-0 text-lead">
          Fifteen short statements show what you usually do in a disagreement: compete, collaborate, compromise,
          accommodate or avoid. Your results link to careers where your approach fits the daily work, based on O*NET
          data.
        </p>
      </section>
      <StyleTest id="conflict" hashKey="k" />
      <AdSlot size="leaderboard" id="conflict-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What are the five conflict styles?",
            a: "Competing means standing your ground to win. Collaborating means working with the other side on a solution that meets both needs. Compromising means meeting in the middle. Accommodating means letting the other side have their way to protect the relationship. Avoiding means stepping back or waiting. These five modes come from a widely used model of conflict behavior first described by Blake and Mouton in the 1960s.",
          },
          {
            q: "Is this the Thomas-Kilmann instrument?",
            a: "No. The Thomas-Kilmann Conflict Mode Instrument is a separate, commercial assessment. We wrote our own 15 statements, three for each mode, and the test has not been scientifically validated.",
          },
          {
            q: "How are careers matched?",
            a: "Each style is linked to official O*NET 31.0 data. Competing uses the skills Negotiation and Persuasion and the level of competition. Collaborating uses Complex Problem Solving, Social Perceptiveness and Coordination. Compromising uses Negotiation and contact with the public and others. Accommodating uses Service Orientation and Social interests. Avoiding favors careers with less contact, competition and public dealing.",
          },
          {
            q: "Is one conflict style the best?",
            a: "No. Each style fits some situations better than others. Avoiding can be wise when tempers are high, and competing can be right when a quick, firm decision is needed. Problems start when you use one style for everything.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool and should not be used to make hiring decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated). Career links: O*NET 31.0 Skills, Work Context and
        Interests (USDOL/ETA, CC BY 4.0), as percentiles across careers. Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Conflict Style Test",
          url: `${SITE.url}/conflict-style-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 15,
        }}
      />
    </div>
  );
}
