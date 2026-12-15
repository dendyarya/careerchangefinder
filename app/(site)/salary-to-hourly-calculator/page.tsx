import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, RelatedLinks, SourcesBox } from "@/components/page/Common";
import { SalaryToHourly } from "@/components/tools/SalaryToHourly";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { convertPay, usd } from "@/lib/tools/pay";

export const metadata = pageMeta({
  title: "Salary to Hourly Calculator: Convert Pay Both Ways",
  description:
    "Convert a yearly salary to an hourly wage, or hourly pay to a yearly salary, with weekly, biweekly and monthly pay. Compare with BLS career pay. Free.",
  path: "/salary-to-hourly-calculator",
});

const HOURLY = [15, 17, 18, 20, 22, 25, 28, 30, 35, 40, 45, 50];
const SALARY = [30000, 40000, 45000, 50000, 55000, 60000, 65000, 70000, 75000, 80000, 90000, 100000];

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Salary to Hourly Calculator" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Salary to Hourly " highlight="Calculator" />
        <p className="m-0 text-lead">
          Turn a yearly salary into an hourly wage, or an hourly wage into a yearly salary, and see what it means per
          week, every two weeks and per month. Then see which careers pay about the same, using official BLS data.
        </p>
      </section>
      <SalaryToHourly />
      <AdSlot size="leaderboard" id="salary-hourly-mid" />

      <section aria-labelledby="sh-tables" className="flex flex-col gap-5">
        <h2 id="sh-tables" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
          Quick conversion tables
        </h2>
        <p className="m-0 max-w-[820px] text-slate">
          Full-time pay at 40 hours a week for 52 weeks (2,080 hours a year), the same convention the Bureau of Labor
          Statistics uses. Before taxes.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          <table className="w-full border-collapse text-left">
            <caption className="pb-2 text-left font-bold">Hourly wage to yearly salary</caption>
            <thead>
              <tr className="border-b-[1.5px] border-mist">
                <th scope="col" className="py-2">
                  Hourly
                </th>
                <th scope="col" className="py-2 text-right">
                  Monthly
                </th>
                <th scope="col" className="py-2 text-right">
                  Yearly
                </th>
              </tr>
            </thead>
            <tbody>
              {HOURLY.map((h) => {
                const r = convertPay(h, "hourly")!;
                return (
                  <tr key={h} className="border-b border-mist">
                    <th scope="row" className="py-2 font-normal">
                      {usd(h)} an hour
                    </th>
                    <td className="py-2 text-right tabular">{usd(r.monthly)}</td>
                    <td className="py-2 text-right font-bold tabular">{usd(r.annual)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <table className="w-full border-collapse text-left">
            <caption className="pb-2 text-left font-bold">Yearly salary to hourly wage</caption>
            <thead>
              <tr className="border-b-[1.5px] border-mist">
                <th scope="col" className="py-2">
                  Yearly
                </th>
                <th scope="col" className="py-2 text-right">
                  Biweekly
                </th>
                <th scope="col" className="py-2 text-right">
                  Hourly
                </th>
              </tr>
            </thead>
            <tbody>
              {SALARY.map((s) => {
                const r = convertPay(s, "annual")!;
                return (
                  <tr key={s} className="border-b border-mist">
                    <th scope="row" className="py-2 font-normal">
                      {usd(s)} a year
                    </th>
                    <td className="py-2 text-right tabular">{usd(r.biweekly)}</td>
                    <td className="py-2 text-right font-bold tabular">{usd(r.hourly, true)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <FaqSection
        title="About converting salary and hourly pay"
        items={[
          {
            q: "How do I convert a yearly salary to an hourly wage?",
            a: "Divide the salary by the number of hours you are paid for in a year. For full-time work that is usually 2,080 hours (40 hours × 52 weeks), so $60,000 a year is about $28.85 an hour. If you work 45 hours a week for the same salary, your real hourly rate is lower: about $25.64.",
          },
          {
            q: "How do I convert an hourly wage to a yearly salary?",
            a: "Multiply the hourly wage by hours per week and by paid weeks per year. A quick shortcut for full-time work: double the hourly wage and add three zeros. $25 an hour is about $50,000 a year (the exact figure is $52,000).",
          },
          {
            q: "What is the difference between biweekly and semimonthly pay?",
            a: "Biweekly means every two weeks, 26 paychecks a year. Semimonthly means twice a month, 24 paychecks a year, so each semimonthly paycheck is a little larger for the same salary.",
          },
          {
            q: "Does this include taxes?",
            a: "No. All figures are gross pay before federal and state income taxes, Social Security, Medicare and other deductions. Take-home pay depends on where you live, your filing status and your benefits.",
          },
          {
            q: "Where do the career pay figures come from?",
            a: "From the Bureau of Labor Statistics Occupational Employment and Wage Statistics (OEWS), May 2025: the national median annual wage for each career. Half of workers in the career earn more and half earn less.",
          },
        ]}
      />
      <RelatedLinks
        links={[
          { label: "Am I underpaid? Salary checker", href: "/am-i-underpaid" },
          { label: "High-paying jobs", href: "/careers/salary/high-paying" },
          { label: "High-paying jobs without a degree", href: "/careers/salary/high-paying-no-degree" },
        ]}
        cta={{ label: "Find better-paying careers", href: "/career-change/tool" }}
      />
      <SourcesBox>
        Hours convention and career pay: U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics,
        May 2025 (annual wages are hourly wages × 2,080 hours).
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Salary to Hourly Calculator",
          url: `${SITE.url}/salary-to-hourly-calculator`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
    </div>
  );
}
