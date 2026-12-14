import { Breadcrumbs, FaqSection, PageTitle, SourcesBox } from "@/components/page/Common";
import { CareerProfile } from "@/components/tests/CareerProfile";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Your Career Profile: Interests, Work Style and Motivation",
  description:
    "Combine your free career, work style, motivation and personality test results into one ranked list of careers. Saved only in your browser.",
  path: "/career-profile",
});

export default function CareerProfilePage() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "Career Profile" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Your " highlight="career profile" />
        <p className="m-0 text-lead">
          One page that brings your test results together: what you enjoy, how you like to work and what drives you,
          turned into a single list of careers. Results are saved only in this browser.
        </p>
      </section>
      <CareerProfile />
      <FaqSection
        title="About your career profile"
        items={[
          {
            q: "Which tests count?",
            a: "Three parts: interests from the Free Career Test, work styles from the Work Style Test, and motivation from the Work Motivation Test. If you have not taken the Work Style Test, your In-Depth Big Five Personality Test fills in your work styles.",
          },
          {
            q: "How is the ranking worked out?",
            a: "Each part ranks every career on its own, from the best fit to the worst, using O*NET and BLS data. We turn each ranking into a score from 0 to 100 so the parts count equally, then average the parts you have taken.",
          },
          {
            q: "Where are my results stored?",
            a: "Only in this browser, on this device. Nothing is sent to us, and the profile is empty on another device or in a private window. You can delete your saved results at the bottom of the career list.",
          },
          {
            q: "Do I need all the tests?",
            a: "No. One test is enough to start, but the list becomes more personal with each part you add. Interests usually matter most for liking a job, so the Free Career Test is a good first step.",
          },
        ]}
      />
      <SourcesBox>
        Interests: O*NET Interest Profiler Short Form and O*NET 31.0 interest profiles. Work styles and work context:
        O*NET 31.0 (USDOL/ETA, CC BY 4.0). Pay: BLS OEWS May 2025. Personality: IPIP 120-item facet inventory (public domain).
      </SourcesBox>
    </div>
  );
}
