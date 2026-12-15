import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, FaqSection, JsonLd, PageTitle, RelatedLinks, SourcesBox } from "@/components/page/Common";
import { CostOfLiving, type RppState } from "@/components/tools/CostOfLiving";
import rpp from "@/data/processed/rpp.json";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Cost of Living Calculator: Compare Salaries by State",
  description:
    "How much salary do you need in another state? Compare cost of living for all 50 states and DC with official BEA price levels, plus pay for your job.",
  path: "/cost-of-living-calculator",
});

const STATES = rpp.states as RppState[];
const RANKED = [...STATES].sort((a, b) => b.all - a.all);

export default function Page() {
  const hi = RANKED[0]!;
  const lo = RANKED[RANKED.length - 1]!;
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Cost of Living Calculator" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Cost of Living " highlight="Calculator" />
        <p className="m-0 text-lead">
          Thinking of moving for a new job? Enter your salary and two states to see what you would need to earn to keep
          the same standard of living, using the official {rpp.year} price levels from the Bureau of Economic Analysis.
          Add your job to compare what it actually pays in each state.
        </p>
      </section>
      <CostOfLiving states={STATES} year={rpp.year} />
      <AdSlot size="leaderboard" id="col-mid" />

      <section aria-labelledby="col-table" className="flex flex-col gap-4">
        <h2 id="col-table" className="m-0 text-h2 leading-[1.08] tracking-[-0.03em]">
          Cost of living by state, {rpp.year}
        </h2>
        <p className="m-0 max-w-[860px] text-slate">
          Price levels compared with the U.S. average (100). Prices were highest in {hi.state} ({hi.all.toFixed(1)}, or{" "}
          {(hi.all - 100).toFixed(1)}% above average) and lowest in {lo.state} ({lo.all.toFixed(1)}, or{" "}
          {(100 - lo.all).toFixed(1)}% below). Housing rents vary far more than everyday goods.
        </p>
        <div
          className="max-w-full overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Cost of living by state table (scrolls sideways on small screens)"
        >
          <table className="w-full min-w-[560px] border-collapse text-left">
            <caption className="sr-only">Regional Price Parities by state, {rpp.year}, U.S. = 100</caption>
            <thead>
              <tr className="border-b-[1.5px] border-mist text-small">
                <th scope="col" className="py-2 pr-2">
                  Rank
                </th>
                <th scope="col" className="py-2 pr-2">
                  State
                </th>
                <th scope="col" className="py-2 text-right">
                  All items
                </th>
                <th scope="col" className="py-2 text-right">
                  Housing (rents)
                </th>
                <th scope="col" className="py-2 text-right">
                  Goods
                </th>
                <th scope="col" className="py-2 text-right">
                  $50,000 there equals
                </th>
              </tr>
            </thead>
            <tbody>
              {RANKED.map((s, i) => (
                <tr key={s.abbr} className="border-b border-mist">
                  <td className="py-2 pr-2 text-muted tabular">{i + 1}</td>
                  <th scope="row" className="py-2 pr-2 font-bold">
                    {s.state}
                  </th>
                  <td className="py-2 text-right font-bold tabular">{s.all.toFixed(1)}</td>
                  <td className="py-2 text-right tabular">{s.housing.toFixed(1)}</td>
                  <td className="py-2 text-right tabular">{s.goods.toFixed(1)}</td>
                  <td className="py-2 text-right tabular">
                    {Math.round(50000 / (s.all / 100)).toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                      maximumFractionDigits: 0,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 text-small text-muted">
          Last column: what $50,000 earned in that state buys at U.S.-average prices ($50,000 ÷ price level × 100).
        </p>
      </section>

      <FaqSection
        title="About the cost of living calculator"
        items={[
          {
            q: "How is the equivalent salary calculated?",
            a: "We multiply your salary by the ratio of the two states' price levels: salary × price level of the new state ÷ price level of your current state. For example, $70,000 in a state with a price level of 90 is like about $85,556 in a state at 110.",
          },
          {
            q: "Where does the data come from?",
            a: `From the U.S. Bureau of Economic Analysis (BEA) Regional Price Parities (RPPs) for ${rpp.year}, released December 10, 2026. RPPs compare the price level of goods and services in each state with the national average, which is set to 100. They cover housing rents, goods, utilities and other services.`,
          },
          {
            q: "Does this include taxes?",
            a: "No. State and local income, sales and property taxes are not part of RPPs, so the real difference can be larger or smaller depending on taxes in each state.",
          },
          {
            q: "Why use state averages? My city is more expensive.",
            a: "State price levels average cities and rural areas. A big metro area usually costs more than its state average and a small town less, so treat the result as a starting point.",
          },
          {
            q: "Should I move for a higher salary?",
            a: "Compare what your job actually pays in each state with the price difference. If pay rises more than prices, the move raises your standard of living. Add your job in the calculator to see this with BLS pay data.",
          },
        ]}
      />
      <RelatedLinks
        links={[
          { label: "Am I underpaid? Salary checker", href: "/am-i-underpaid" },
          { label: "Salary to hourly calculator", href: "/salary-to-hourly-calculator" },
          { label: "Same job, different pay: our state study", href: "/research/same-job-different-pay" },
        ]}
        cta={{ label: "Find better-paying careers", href: "/career-change/tool" }}
      />
      <SourcesBox>
        Price levels: U.S. Bureau of Economic Analysis, Table SARPP, Regional Price Parities by State, {rpp.year}{" "}
        (released December 10, 2026), U.S. = 100. Job pay: BLS Occupational Employment and Wage Statistics, May 2025,
        state medians.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Cost of Living Calculator",
          url: `${SITE.url}/cost-of-living-calculator`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
    </div>
  );
}
