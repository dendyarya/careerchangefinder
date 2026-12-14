import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { StyleTest } from "@/components/tests/StyleTest";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Learning Style Test: How Do You Like to Learn?",
  description:
    "A free 16-question learning style test. See whether you prefer to learn by seeing, listening, reading or doing, and training formats that suit you.",
  path: "/learning-style-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Learning Style Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Learning Style Test" />
        <p className="m-0 text-lead">
          Sixteen short statements show how you prefer to take in new information: by seeing, listening, reading and
          writing, or doing. Your results suggest training formats for learning the skills of a new career, with an
          honest note on what the research says.
        </p>
      </section>
      <StyleTest id="learning" hashKey="n" />
      <AdSlot size="leaderboard" id="learning-style-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What are the four learning styles?",
            a: "Seeing (diagrams, videos, demonstrations), listening (explanations and discussion), reading and writing (books, manuals, notes) and doing (practice and hands-on work). Similar four-part models are widely used; this test is not the VARK questionnaire.",
          },
          {
            q: "Do learning styles really matter?",
            a: "Preferences are real, but research has not found that teaching people in their preferred style helps them learn more (Pashler and colleagues, 2008). Most skills are learned best with a mix: see it, hear it explained, read about it and practice. Use your result to choose formats you enjoy and will stick with.",
          },
          {
            q: "Why is there no career list?",
            a: "How you like to learn says little about which career fits you. Instead, the results suggest ways to learn the skills of a new career, such as apprenticeships, online courses or study groups. For career matches, take the Free Career Test.",
          },
          {
            q: "Is this test validated?",
            a: "No. We wrote our own 16 statements, four for each style, and the test has not been scientifically validated.",
          },
          {
            q: "Is this a hiring test?",
            a: "No. It is a free self-reflection tool and should not be used to make hiring or admission decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own, not validated). Research note: Pashler, McDaniel, Rohrer and Bjork
        (2008), Learning Styles: Concepts and Evidence, Psychological Science in the Public Interest.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Learning Style Test",
          url: `${SITE.url}/learning-style-test`,
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 16,
        }}
      />
    </div>
  );
}
