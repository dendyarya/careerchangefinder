import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, RelatedLinks, SourcesBox } from "@/components/page/Common";
import { CareerChangeCalc } from "@/components/tools/CareerChangeCalc";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Career Change Calculator: When Will It Pay Off?",
  description:
    "See when a career change pays off: training cost, time in school and starting pay vs. staying put, with official BLS pay for your current and new job.",
  path: "/career-change-calculator",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Career Change Calculator" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Career Change " highlight="Calculator" />
        <p className="m-0 text-lead">
          Thinking about retraining? Enter your pay now, the starting pay in the new career, and the time and money
          training will take. We show when the switch breaks even and how far ahead or behind you would be after 10
          years. Pick jobs to fill in official BLS pay.
        </p>
      </section>
      <CareerChangeCalc />
      <AdSlot size="leaderboard" id="career-change-calculator-mid" />
      <FaqSection
        title="About this calculator"
        items={[
          {
            q: "How is the break-even point calculated?",
            a: "We add up your earnings month by month on both paths. The new path pays the training cost up front, earns your income while training, then the new career's pay. The break-even point is the first month the new path's total catches up with staying in your current job.",
          },
          {
            q: "Why does it use the 25th percentile as starting pay?",
            a: "People entering a career usually earn less than workers with years of experience. The 25th percentile (the pay that 25% of workers earn less than) is a common rough guide for a starting point, because BLS does not publish entry-level pay; you can change it.",
          },
          {
            q: "Where do the pay figures come from?",
            a: "When you pick a job, from the Bureau of Labor Statistics Occupational Employment and Wage Statistics, May 2025 (national figures).",
          },
          {
            q: "What about apprenticeships?",
            a: "Many apprenticeships pay a wage while you train, often with little or no tuition. Enter that wage as income while training and a low or zero training cost.",
          },
          {
            q: "Is this financial advice?",
            a: "No. It is a planning estimate before taxes. Real outcomes depend on your area, employer and how fast you advance.",
          },
        ]}
      />
      <RelatedLinks
        links={[
          { label: "Career Change Tool", href: "/career-change/tool" },
          { label: "How to change careers without a pay cut", href: "/guides/how-to-change-careers-without-a-pay-cut" },
          { label: "Am I underpaid? Salary checker", href: "/am-i-underpaid" },
        ]}
        cta={{ label: "Find better-paying careers", href: "/career-change/tool" }}
      />
      <SourcesBox>
        Pay when you pick a job: U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics, May 2025,
        national 25th percentile and median. Other inputs come from you.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Career Change Calculator",
          url: `${SITE.url}/career-change-calculator`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
    </div>
  );
}
