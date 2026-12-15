import { AdSlot } from "@/components/AdSlot";
import {
  Breadcrumbs,
  FaqSection,
  JsonLd,
  PageTitle,
  RelatedLinks,
  SourcesBox,
  UpdatedLine,
} from "@/components/page/Common";
import { UnderpaidChecker } from "@/components/tools/UnderpaidChecker";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Am I Underpaid? Free Salary Checker by Job and State",
  description:
    "Compare your pay with official BLS wages for your job in your state. See your percentile and whether you are paid below, within or above the typical range.",
  path: "/am-i-underpaid",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Am I Underpaid?" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Am I " highlight="Underpaid?" />
        <p className="m-0 text-lead">
          Pick your job and state and enter your pay. We compare it with what other workers in the same job earn, using
          the latest official wage survey from the Bureau of Labor Statistics, and show where you fall.
        </p>
        <UpdatedLine sources="BLS OEWS May 2025, national and state" />
      </section>
      <UnderpaidChecker />
      <AdSlot size="leaderboard" id="underpaid-mid" />
      <FaqSection
        title="About the salary checker"
        items={[
          {
            q: "How do I know if I am underpaid?",
            a: "Compare your pay with what others in the same job and area earn. If you are below the 25th percentile, three in four workers in your job earn more than you. That is a sign to look closer, especially if you have several years of experience.",
          },
          {
            q: "What is a percentile?",
            a: "The 25th percentile is the pay that 25% of workers earn less than and 75% earn more than. The median (50th percentile) is the middle. BLS publishes the 10th, 25th, 50th, 75th and 90th percentiles; we estimate where your pay falls between them with a straight line.",
          },
          {
            q: "Where does the data come from?",
            a: "From the Bureau of Labor Statistics Occupational Employment and Wage Statistics (OEWS), May 2025, which surveys employers across the U.S. It covers employees, not the self-employed. Wages include base pay, commissions, tips and production bonuses, but not overtime, shift differentials or year-end bonuses.",
          },
          {
            q: "Why might I earn less than the median and still be paid fairly?",
            a: "Pay rises with experience, so new workers often start below the median. Pay also differs by city within a state, by industry and by employer size. Use the result as a starting point for research, not a final answer.",
          },
          {
            q: "What can I do if I am underpaid?",
            a: "Gather evidence (this comparison, job ads in your area, your results), then ask for a raise with a specific number. If your whole field pays less than you need, compare careers that use the skills you already have with our Career Change Tool.",
          },
          {
            q: "Is my salary stored?",
            a: "No. The comparison runs in your browser and your pay is never sent to us.",
          },
        ]}
      />
      <RelatedLinks
        links={[
          { label: "Salary to hourly calculator", href: "/salary-to-hourly-calculator" },
          { label: "High-paying jobs", href: "/careers/salary/high-paying" },
          { label: "How to change careers without a pay cut", href: "/guides/how-to-change-careers-without-a-pay-cut" },
        ]}
        cta={{ label: "Find better-paying careers", href: "/career-change/tool" }}
      />
      <SourcesBox>
        Pay: U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics, May 2025, national and state
        estimates (annual wages; hourly pay is converted at 2,080 hours a year).
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Am I Underpaid? Salary Checker",
          url: `${SITE.url}/am-i-underpaid`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
    </div>
  );
}
