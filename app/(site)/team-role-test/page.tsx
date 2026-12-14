import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Team Role Test: What Role Do You Play in a Team?",
  description:
    "A free 18-question team role test. See if you are a Coordinator, Idea Generator, Analyst, Organizer, Supporter or Finisher, and careers that suit you.",
  path: "/team-role-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Team Role Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Team Role Test" />
        <p className="m-0 text-lead">
          Eighteen short statements show the part you usually play in a group: Coordinator, Idea Generator, Analyst,
          Organizer, Supporter or Finisher. Your results link to careers that rely on your strongest roles, based on
          O*NET data.
        </p>
      </section>
      <StyleTest id="team" hashKey="r" />
      <AdSlot size="leaderboard" id="team-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What are the six team roles?",
            a: "Coordinators organize the group and hand out tasks. Idea Generators come up with new ideas. Analysts check the facts and spot weak points. Organizers turn plans into schedules and steps. Supporters keep people working well together. Finishers check the details and make sure the work is done right. Strong teams usually need all six.",
          },
          {
            q: "Is this the Belbin test?",
            a: "No. Belbin Team Roles is a separate, commercial assessment with its own role names. We wrote our own 18 statements and six roles, and the test has not been scientifically validated.",
          },
          {
            q: "How are careers matched?",
            a: "Each role is linked to official O*NET 31.0 data. Coordinator uses Coordination, Management of Personnel Resources and how often a job leads others. Idea Generator uses Artistic interests, Technology Design and freedom to make decisions. Analyst uses Investigative interests, Systems Evaluation and Operations Analysis. Organizer uses Conventional interests, Time Management and Management of Material Resources. Supporter uses Social Perceptiveness, Social interests and Service Orientation. Finisher uses Quality Control Analysis, Operations Monitoring and Conventional interests.",
          },
          {
            q: "Can I have more than one team role?",
            a: "Yes. Most people have two or three roles they slip into easily and others they can play when needed. Your results show all six, from strongest to weakest.",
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
          name: "Team Role Test",
          url: `${SITE.url}/team-role-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 18,
        }}
      />
    </div>
  );
}
