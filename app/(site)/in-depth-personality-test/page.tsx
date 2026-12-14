import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, SourcesBox } from "@/components/page/Common";
import { BigFive120Test } from "@/components/tests/BigFive120Test";
import b5 from "@/data/tests/big-five-ipip120.json";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "In-Depth Big Five Personality Test (120 Questions)",
  description:
    "A free 120-question Big Five personality test (public-domain IPIP items). See your five traits, 30 facets and careers that fit your personality. No sign-up.",
  path: "/in-depth-personality-test",
});

export default function InDepthPersonalityTestPage() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tests", href: "/tests" }, { name: "In-Depth Big Five Test" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="In-depth " highlight="Big Five personality test" />
        <p className="m-0 text-lead">
          120 statements from a public-domain IPIP inventory measure your five broad traits and the 30 facets inside
          them, such as Assertiveness, Orderliness and Imagination. Your results link to careers that rely on the work
          styles your personality points to.
        </p>
        <p className="m-0 text-small text-muted">
          Short on time? The <Link href="/big-five-personality-test">50-question Big Five test</Link> takes about 5
          minutes but has no facet scores.
        </p>
      </section>
      <BigFive120Test />
      <AdSlot size="leaderboard" id="b5x-mid" />
      <FaqSection
        title="About this test"
        items={[
          {
            q: "What does this test measure?",
            a: "It measures the five broad traits of the Five-Factor Model (Neuroticism, Extraversion, Openness to Experience, Agreeableness and Conscientiousness) and six narrower facets inside each one, 30 in total. Each facet has four statements, so the whole test has 120.",
          },
          {
            q: "Where do the questions come from?",
            a: "The statements are a 120-item facet inventory published by psychologist John A. Johnson in 2014, built from the International Personality Item Pool, which is in the public domain. We use the statements, answer scale and scoring keys unchanged. The facet descriptions and result text are our own.",
          },
          {
            q: "How is it different from the 50-question Big Five test?",
            a: "Both measure the same five traits with public-domain IPIP statements. The 120-question test also scores 30 facets, which shows more detail: two people with the same Extraversion score can differ a lot in Assertiveness or Cheerfulness. It takes about 12 minutes instead of 5.",
          },
          {
            q: "Are the scores percentiles?",
            a: "No. Scores run from 0 to 100 within the range your answers could take, and the bands (low, average, high) split that range into thirds. No population norms are published with this inventory, so the scores compare your answers with each other, not with other people.",
          },
          {
            q: "How are careers matched?",
            a: "We map facets to ten O*NET 31.0 Work Styles (for example, Orderliness and Dutifulness to Attention to Detail, and low Anxiety and Vulnerability to Stress Tolerance). Careers that list your strongest styles among their five most important ones rank highest. The mapping is our own and is shown with your results.",
          },
          {
            q: "Why are there questions about voting?",
            a: "The Liberalism facet of the original inventory includes two statements about voting for liberal or conservative candidates. We keep the test unchanged so the scoring stays valid. Your answers never leave your browser, and this facet does not affect the career matches.",
          },
          {
            q: "Is this a clinical or hiring test?",
            a: "No. It is a free self-reflection tool. It cannot diagnose anything and should not be used to make hiring or promotion decisions.",
          },
        ]}
      />
      <SourcesBox>
        Questions: IPIP 120-item facet inventory (Johnson, 2014). {b5.license.attribution} Career links: O*NET 31.0 Work Styles (USDOL/ETA, CC BY 4.0),
        with our own facet-to-style mapping. Pay: BLS OEWS May 2025.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "In-Depth Big Five Personality Test",
          url: `${SITE.url}/in-depth-personality-test`,
          about: "Big Five personality traits, facets and careers",
          educationalUse: "self-assessment",
          isAccessibleForFree: true,
          numberOfQuestions: 120,
        }}
      />
    </div>
  );
}
