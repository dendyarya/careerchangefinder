import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, RelatedLinks, SourcesBox } from "@/components/page/Common";
import { OvertimeCalculator } from "@/components/tools/OvertimeCalculator";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Overtime Calculator: Time and a Half Pay",
  description:
    "Calculate overtime pay at time and a half or double time. Enter your hourly rate and hours to see regular pay, overtime pay and your weekly total. Free.",
  path: "/overtime-calculator",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Overtime Calculator" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Overtime " highlight="Calculator" />
        <p className="m-0 text-lead">
          Enter your hourly rate and the hours you worked this week. We split your pay into regular hours and overtime
          at time and a half (or double time) and show your weekly total, based on the federal overtime rule.
        </p>
      </section>
      <OvertimeCalculator />
      <AdSlot size="leaderboard" id="overtime-calculator-mid" />
      <FaqSection
        title="About this calculator"
        items={[
          {
            q: "How is overtime calculated?",
            a: "Under the federal Fair Labor Standards Act, covered nonexempt employees must get overtime pay for hours worked over 40 in a workweek at a rate of at least one and a half times their regular rate. At $22 an hour, overtime is $33 an hour.",
          },
          {
            q: "Do I get overtime for more than 8 hours in a day?",
            a: "Not under federal law, which works on a workweek basis (over 40 hours). Some states add daily overtime. In California, for example, hours over 8 in a workday (up to 12) are paid at 1.5 times, and hours over 12 in a workday at double time, with special rules for a seventh consecutive day.",
          },
          {
            q: "Who is not eligible for overtime?",
            a: "Employees who qualify for an exemption, such as many executive, administrative and professional employees. Under the regulations the Department of Labor restored in May 2026, most of these exempt employees must be paid a salary of at least $684 a week; certain highly compensated employees have a $107,432 total annual pay threshold.",
          },
          {
            q: "What is the regular rate of pay?",
            a: "Under the FLSA the regular rate includes all pay for hours worked, services or performance, with some exclusions set by law. Nondiscretionary bonuses, such as production, attendance or safety bonuses, must be included, which raises your overtime rate. Discretionary bonuses can be left out. This calculator uses your base hourly rate.",
          },
          {
            q: "Is double time required by law?",
            a: "Not by federal law. Double time comes from some state laws (such as California for long days), union contracts or employer policy.",
          },
        ]}
      />
      <RelatedLinks
        links={[
          { label: "Salary to hourly calculator", href: "/salary-to-hourly-calculator" },
          { label: "Raise calculator", href: "/raise-calculator" },
          { label: "Am I underpaid? Salary checker", href: "/am-i-underpaid" },
        ]}
        cta={{ label: "Find better-paying careers", href: "/career-change/tool" }}
      />
      <SourcesBox>
        Federal overtime rule: U.S. Department of Labor, Wage and Hour Division, Overtime Pay (FLSA), Fact Sheet #56A (regular rate) and Fact Sheet #56C (bonuses). Exemption salary
        levels: U.S. Department of Labor news release 26-716-NAT, May 14, 2026. California daily overtime: California
        Department of Industrial Relations, Labor Commissioner&apos;s Office, Overtime FAQ.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Overtime Calculator",
          url: `${SITE.url}/overtime-calculator`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
    </div>
  );
}
