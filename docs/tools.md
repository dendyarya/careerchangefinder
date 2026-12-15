# Free tools (salary and resume)

All tools are client components on static pages; nothing the visitor types is sent to the server.

| Page | Component | Data route | Source |
| --- | --- | --- | --- |
| `/salary-to-hourly-calculator` | `components/tools/SalaryToHourly.tsx` | `/pay-data.json` (non-thin careers, national median) | BLS OEWS May 2025 |
| `/am-i-underpaid` | `components/tools/UnderpaidChecker.tsx` | `/salary-data/<slug>.json` (national and state p10–p90) | BLS OEWS May 2025 (`occupations.json`, `data/processed/wages`) |
| `/resume-skills` | `components/tools/ResumeSkills.tsx` | `/resume-data/<slug>.json` (skills, knowledge, work styles, 12 tasks, 8 titles) | O*NET 31.0 |
| `/tools` | hub page | — | — |

Pay math lives in `lib/tools/pay.ts` (unit tests in `lib/tools/__tests__/pay.test.ts`):

- `convertPay`: annual = hourly × hours/week × paid weeks/year (defaults 40 × 52 = 2,080 hours, the BLS
  convention); daily assumes a 5-day week; biweekly = 2 weeks, semimonthly = annual / 24.
- `payPercentile`: straight-line interpolation between the published BLS points (10, 25, 50, 75, 90);
  below the lowest or above the highest published point is reported as such, never extrapolated. Missing
  points are skipped.
- `payVerdict`: below p10 "may be underpaid", p10–p25 "below typical", p25–p75 "typical", p75–p90 "above",
  above p90 "top earners". Hourly input is converted at 2,080 hours.

The salary checker names the broader BLS group when `wage.is_group` is true, and links the career-change page
only when `careerChangeSources()` publishes it. OEWS wages include base pay, commissions, tips and production
bonuses, and exclude overtime, shift differentials and nonproduction (e.g. year-end) bonuses; the page says so.

Share cards: `TOOL_CARDS` in `lib/testCards.ts`.

Planned: Cost of Living Salary Calculator (BEA Regional Price Parities by state). Needs the full 2025 SARPP table
from apps.bea.gov, which the build sessions cannot reach yet.
