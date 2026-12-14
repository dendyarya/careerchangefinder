import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Communication Style Test: How Do You Communicate?",
  description:
    "A free 12-question communication style test. See if you are mostly direct, expressive, analytical or supportive, and careers that suit your style.",
  path: "/communication-style-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Communication Style Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Communication Style Test" />
        <p className="m-0 text-lead">
          Twelve short statements show how you usually talk, write and listen: direct, expressive, analytical or
          supportive. Your results link to careers where your style is an advantage, based on O*NET data.
        </p>
      </section>
      <StyleTest id="communication" hashKey="c" />
      <AdSlot size="leaderboard" id="communication-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What are the four communication styles?",
            a: "Direct communicators get to the point and push for decisions. Expressive communicators talk with energy and enjoy meeting and presenting to people. Analytical communicators rely on facts and logic. Supportive communicators listen closely and notice how others feel. Everyone uses all four to some degree.",
          },
          {
            q: "Where do the questions come from?",
            a: "We wrote the 12 statements ourselves, three for each style, with one reversed statement per style. The test has not been scientifically validated. It is meant to help you reflect on how you communicate.",
          },
          {
            q: "How are careers matched?",
            a: "Each style is linked to official O*NET 31.0 data. Direct uses the skills Persuasion and Negotiation and the level of competition. Expressive uses how often a job deals with the public, contact with others and Enterprising interests. Analytical uses Investigative interests, Complex Problem Solving and Systems Analysis. Supportive uses Social Perceptiveness, Service Orientation and Social interests.",
          },
          {
            q: "Can I change my communication style?",
            a: "Yes. Styles are habits, not fixed traits. Knowing your default helps you notice when a situation, such as a negotiation or a difficult conversation, needs a different approach.",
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
          name: "Communication Style Test",
          url: `${SITE.url}/communication-style-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 12,
        }}
      />
    </div>
  );
}
