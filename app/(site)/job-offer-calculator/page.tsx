import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, RelatedLinks, SourcesBox } from "@/components/page/Common";
import { JobOfferCompare } from "@/components/tools/JobOfferCompare";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Job Offer Comparison Calculator: Compare Two Offers",
  description:
    "Compare two job offers side by side: salary, bonus, 401(k) match, health premiums, paid time off and commute, plus what each pays per hour of your time.",
  path: "/job-offer-calculator",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Job Offer Comparison Calculator" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Job Offer " highlight="Comparison Calculator" />
        <p className="m-0 text-lead">
          Got two offers? Enter the salary, bonus, 401(k) match, health insurance cost, paid time off and commute for
          each. We add it all up to show which is worth more per year, and which pays more for each hour of your time
          once commuting is counted.
        </p>
      </section>
      <JobOfferCompare />
      <AdSlot size="leaderboard" id="job-offer-calculator-mid" />
      <FaqSection
        title="About this calculator"
        items={[
          {
            q: "How do I compare two job offers?",
            a: "Look beyond salary: add bonuses and the employer's 401(k) match, subtract what you pay for health insurance and commuting, and consider your time. A higher salary with a long commute and more hours can pay less per hour of your life.",
          },
          {
            q: "How is the 401(k) match counted?",
            a: "As salary \u00d7 match %. A 4% match on $75,000 adds $3,000 a year, if you contribute enough to get the full match. Vesting rules can mean you lose unvested matching money if you leave early.",
          },
          {
            q: "How does paid time off change the comparison?",
            a: "More paid time off means fewer hours worked for the same pay. We subtract PTO days from 52 weeks (5 days a week) when working out hours and value per hour.",
          },
          {
            q: "What is not included?",
            a: "Taxes, stock or equity, pensions, tuition help, career growth, job security and how much you will enjoy the work. Use the numbers as one input in your decision.",
          },
          {
            q: "Should I negotiate?",
            a: "Often, yes. Knowing what your job pays in your state helps: check our salary checker before you reply to an offer.",
          },
        ]}
      />
      <RelatedLinks
        links={[
          { label: "Am I underpaid? Salary checker", href: "/am-i-underpaid" },
          { label: "Cost of living calculator", href: "/cost-of-living-calculator" },
          { label: "Salary to hourly calculator", href: "/salary-to-hourly-calculator" },
        ]}
        cta={{ label: "Find better-paying careers", href: "/career-change/tool" }}
      />
      <SourcesBox>
        Calculator inputs come from you; no outside data is used. Hours: 52 weeks minus paid time off (5 days a week).
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Job Offer Comparison Calculator",
          url: `${SITE.url}/job-offer-calculator`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
    </div>
  );
}
