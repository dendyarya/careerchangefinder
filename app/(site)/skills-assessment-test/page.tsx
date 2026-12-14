import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Skills Assessment Test: Careers That Use Your Skills",
  description:
    "Rate yourself on 25 official O*NET skills, from problem solving to programming, and see careers where your strongest skills matter most.",
  path: "/skills-assessment-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Skills Assessment Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Skills Assessment Test" />
        <p className="m-0 text-lead">
          Rate yourself on the 25 skills O*NET uses to describe every U.S. occupation, from complex problem solving and
          negotiation to repairing and programming. Your results show careers where your strongest skills are most
          important, based on official O*NET data.
        </p>
      </section>
      <StyleTest id="skills" hashKey="s" />
      <AdSlot size="leaderboard" id="skills-assessment-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "Which skills does the test cover?",
            a: "The 25 cross-functional skills in the O*NET database: complex problem solving, coordination, equipment maintenance and selection, installation, instructing, judgment and decision making, managing money, materials and people, negotiation, operation and control, operations analysis and monitoring, persuasion, programming, quality control analysis, repairing, service orientation, social perceptiveness, systems analysis and evaluation, technology design, time management and troubleshooting.",
          },
          {
            q: "How are careers matched?",
            a: "O*NET rates how important each skill is in every occupation (O*NET 31.0 Skills, importance scale). We turn each rating into a percentile across the 875 careers with a full page. Careers where your highest-rated skills are most important rank first; skills you rated low barely count.",
          },
          {
            q: "Is this a competency test?",
            a: "It is a self-assessment, not a test with right answers. Self-ratings are a useful starting point but can be too high or too low, so ask a coworker or manager how they would rate you.",
          },
          {
            q: "How is this different from the Transferable Skills Finder?",
            a: "The Transferable Skills Finder starts from a job you have had and uses that job's O*NET skill profile. This test starts from your own ratings, so it also works if your skills come from school, volunteering or hobbies.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool and should not be used to make hiring decisions.",
          },
        ]}
      />
      <SourcesBox>
        Skills and career links: O*NET 31.0 Skills importance (USDOL/ETA, CC BY 4.0), as percentiles across careers;
        statements are our own wording. Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Skills Assessment Test",
          url: `${SITE.url}/skills-assessment-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 25,
        }}
      />
    </div>
  );
}
