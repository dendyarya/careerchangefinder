import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { AptitudeTest } from "@/components/tests/AptitudeTest";
import { APT } from "@/lib/scoring/aptitude";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free Error Checking Test: Spot the Differences",
  description: "A free 10-question error checking test. Compare codes with their copies and count the errors quickly and accurately.",
  path: "/error-checking-test",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Error Checking Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Free " highlight="Error Checking Test" />
        <p className="m-0 text-lead">Ten sets of five codes and their copies. Count how many copies contain an error. Error checking tests are used for administrative, data entry, finance and quality control roles.</p>
      </section>
      <AptitudeTest test={APT.errors} />
      <AdSlot size="leaderboard" id="errors-apt-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "How can I check faster without missing errors?",
            a: "Compare in small chunks (two or three characters at a time), keep your place with a finger or cursor, and pay special attention to similar characters such as 3 and 8 or M and N.",
          },
          {
            q: "Which careers use this skill?",
            a: "Roles where accuracy matters, such as bookkeeping, data entry, quality inspection and pharmacy work; see the career list in your results.",
          },
          {
            q: "How is my score calculated?",
            a: "One point for each correct answer. We show your raw score and the time you took. The test has not been normed, so the score is not an IQ, a percentile or a pass or fail.",
          },
          {
            q: "Is this an official or employer test?",
            a: "No. It is a free practice test with our own questions, written to resemble common aptitude test formats. Use it to get familiar with the question types, not to predict your result on a specific employer test.",
          },
          {
            q: "Which careers are shown with my result?",
            a: "Careers where O*NET rates the related skills as most important, as percentiles across 875 careers. The list is the same for every score; it shows where this kind of thinking is used most, not a prediction from your result.",
          },
        ]}
      />
      <SourcesBox>
        Questions: Career Change Finder (our own practice questions; not validated or normed). Answers to generated
        questions are computed and checked in code. Career links: O*NET 31.0 Skills, Work Context and Interests
        (USDOL/ETA, CC BY 4.0). Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Error Checking Test",
          url: `${SITE.url}/error-checking-test`,
          educationalUse: "practice test",
          isAccessibleForFree: true,
          numberOfQuestions: 10,
        }}
      />
    </div>
  );
}
