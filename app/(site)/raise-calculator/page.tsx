import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, RelatedLinks, SourcesBox } from "@/components/page/Common";
import { RaiseCalculator } from "@/components/tools/RaiseCalculator";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Raise Calculator: New Pay, % Increase and Inflation",
  description:
    "Work out your new salary after a raise, the percent increase between two salaries, and whether your raise beats inflation. Free, yearly or hourly.",
  path: "/raise-calculator",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Raise Calculator" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Raise " highlight="Calculator" />
        <p className="m-0 text-lead">
          Enter your pay and a raise as a percent or dollar amount to see your new pay per year, month and paycheck. Or
          enter two salaries to get the percent increase. We also show whether the raise keeps up with the latest
          inflation rate from the Bureau of Labor Statistics.
        </p>
      </section>
      <RaiseCalculator />
      <AdSlot size="leaderboard" id="raise-calculator-mid" />
      <FaqSection
        title="About this calculator"
        items={[
          {
            q: "How do I calculate a raise percentage?",
            a: "Subtract the old pay from the new pay, divide by the old pay and multiply by 100. Going from $55,000 to $60,000 is a raise of $5,000 \u00f7 $55,000 \u00d7 100 = 9.09%.",
          },
          {
            q: "How do I calculate my new salary after a raise?",
            a: "Multiply your pay by 1 plus the raise as a decimal. A 4% raise on $55,000 is $55,000 \u00d7 1.04 = $57,200.",
          },
          {
            q: "What is a good raise?",
            a: "It depends on your field and performance, but a useful test is inflation: if your raise is smaller than the rise in prices, your buying power falls. Consumer prices rose 3.7% over the 12 months ending November 2026 (BLS CPI-U, not seasonally adjusted).",
          },
          {
            q: "What is a raise after inflation?",
            a: "Your real raise: (1 + raise) \u00f7 (1 + inflation) \u2212 1. A 5% raise with 3.7% inflation is a real raise of about 1.25%.",
          },
          {
            q: "Does this include taxes?",
            a: "No. All figures are before taxes and deductions; a raise can change your tax withholding.",
          },
        ]}
      />
      <RelatedLinks
        links={[
          { label: "Am I underpaid? Salary checker", href: "/am-i-underpaid" },
          { label: "Salary to hourly calculator", href: "/salary-to-hourly-calculator" },
          { label: "Latest consumer prices report", href: "/news/november-2026-cpi-prices-fall-real-pay-up" },
        ]}
        cta={{ label: "Find better-paying careers", href: "/career-change/tool" }}
      />
      <SourcesBox>
        Inflation default: U.S. Bureau of Labor Statistics, Consumer Price Index, November 2026 (released December 10,
        2026): CPI-U all items, 3.7% over the 12 months ending November 2026, not seasonally adjusted.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Raise Calculator",
          url: `${SITE.url}/raise-calculator`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
    </div>
  );
}
