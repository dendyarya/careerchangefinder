# Free tools (salary and resume)

All tools are client components on static pages; nothing the visitor types is sent to the server.

| Page | Component | Data route | Source |
| --- | --- | --- | --- |
| `/salary-to-hourly-calculator` | `components/tools/SalaryToHourly.tsx` | `/pay-data.json` (non-thin careers, national median) | BLS OEWS May 2025 |
| `/am-i-underpaid` | `components/tools/UnderpaidChecker.tsx` | `/salary-data/<slug>.json` (national and state p10–p90) | BLS OEWS May 2025 (`occupations.json`, `data/processed/wages`) |
| `/resume-skills` | `components/tools/ResumeSkills.tsx` | `/resume-data/<slug>.json` (skills, knowledge, work styles, 12 tasks, 8 titles) | O*NET 31.0 |
| `/cost-of-living-calculator` | `components/tools/CostOfLiving.tsx` | state list passed as a prop from `data/processed/rpp.json`; optional job pay from `/salary-data/<slug>.json` | BEA RPP 2025 (`scripts/etl/build_rpp.py` from `data/raw/bea/SARPP_STATE_2008_2025.csv`), BLS OEWS May 2025 |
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

`equivalentSalary`: salary × RPP(to) / RPP(from), all items. "Worth at U.S.-average prices" = pay ÷ (RPP / 100). Taxes are not included and the page says so. To refresh: download SARPP.zip from apps.bea.gov (attach it if the session cannot reach the host), replace the CSV, update `YEAR` and `released` in the script, run it.
