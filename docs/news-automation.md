# Daily news task (runbook)

A scheduled task runs once a day at a different time on each weekday and publishes **one article every
day**. The site owner approved daily news on Nov 11, 2026 and on Dec 15, 2026 asked that News update
every day ("news tetap update setiap hari"). So each run picks the best story it can verify, in this order
(section 2): a major labor or pay data release, another official release or BLS article, or, when nothing
official is new (most weekends), a **data brief**: a short original analysis of the official data the site
is built on. Never invent news and never pad: if no story passes the checks, publish nothing and report why.
Publish times vary by weekday; every push to `main` deploys production.

## 1. Set up the session

```bash
cd /home/claude/careerchangefinder 2>/dev/null || git clone https://github.com/dendyarya/careerchangefinder /home/claude/careerchangefinder
cd /home/claude/careerchangefinder
git fetch origin && git checkout -B main origin/main
git merge-base --is-ancestor origin/staging origin/main || echo "STOP: staging has commits main does not have"
npm ci
```

If `staging` is ahead of `main` (someone saved in the CMS), stop and report instead of publishing.

## 2. Pick today's story (one article per day)

First check that no article has been published today (U.S. Eastern) yet; if one has, stop.

### Tier 1: a major release in the last 36 hours

A release counts if it came out **in the last 36 hours** and no article covers it yet (see the newest
files in `content/news` and their **Sources:** line):

| Release | Agency | Usual timing |
| --- | --- | --- |
| The Employment Situation (jobs report) | BLS | first Friday, 8:30 a.m. ET |
| Job Openings and Labor Turnover Survey (JOLTS) | BLS | early in the month, 10:00 a.m. ET |
| Consumer Price Index and Real Earnings | BLS | mid-month, 8:30 a.m. ET |
| State Employment and Unemployment | BLS | mid to late month |
| Employment Cost Index | BLS | quarterly |
| Unemployment Insurance Weekly Claims | DOL | every Thursday, 8:30 a.m. ET |
| Personal Income by State, Regional Price Parities | BEA | as scheduled |
| O*NET database releases | DOL / National Center for O*NET Development | a few times a year |

Use WebSearch to find the release, then WebFetch the **official page** (bls.gov, dol.gov, bea.gov,
census.gov, onetcenter.org). Never take numbers from news outlets or blogs; other outlets may only be linked
as "also reported by". If several releases are new, write about the most important one (jobs report >
JOLTS > CPI/real earnings > state data > weekly claims), and leave the others for Tier 2 on later days if
they are still recent. One article per day at most.

### Tier 2: another official release or BLS article in the last 72 hours

If no Tier 1 release is new, look for something published in the last 72 hours and not yet covered:
other BLS news releases (Metropolitan Area Employment and Unemployment, County Employment and Wages
(QCEW), Employer Costs for Employee Compensation, Productivity and Costs, Business Employment Dynamics,
Union Membership, Employee Tenure, American Time Use, Employment Projections, Occupational Outlook
Handbook updates), BLS **The Economics Daily** articles (`bls.gov/opub/ted/`) and Monthly Labor Review
articles, Census releases on jobs and business (Business Formation Statistics, American Community Survey
tables on work, commuting or earnings), DOL news releases on apprenticeships, workforce programs or pay
rules (`dol.gov/newsroom`), and O*NET updates. Pick the one most useful to someone thinking about a career
change. Same rules: official page only, numbers only from that page or our data.

### Tier 3: a data brief from our own official data

If nothing in Tier 1 or 2 is new (typical on weekends and holidays), write a **data brief**: a short,
original analysis of the official data behind the site, with a fresh angle that no article or research page
covers yet (check `content/news` for the last 60 days and `/research`). Good briefs answer one practical
question for career changers, for example: the best-paid careers that need no degree; careers with the
most openings for people over 50; the biggest pay jumps from one common job to a related one; careers
where the top 10% earn the most; jobs with the most predictable schedules; careers that grew most in
employment; what a state or metro pays for one popular career. Rules:

- Data only from the repo's official datasets: `data/processed/occupations.json` (BLS OEWS May 2025:
  pay, employment, education, job zone), O*NET 31.0 fields in `data/` and BLS Employment Projections where
  the repo has them. Compute every number with a short script and keep only careers that are not `thin`;
  say "for the broader group" when `wage.is_group` is true.
- Say plainly in the lead that it is a Career Change Finder analysis of BLS (or O*NET) data, name the
  dataset and period, and never present it as a new government release.
- Title it as a finding, not as breaking news (no "today", "just released"). 450–800 words, a table, 3–6
  career links, one tool or guide link, and a short "How we did it" paragraph (filters and counts).
- **Sources:** the first link must be the most specific official page for the data used (for example the
  BLS OEWS national tables, an OOH page or an O*NET page) and must differ from the first Sources link of every
  article in the last 5 days (`check_news.py --new` enforces this).
- Do not repeat a brief's angle within 60 days, and do not run more than two briefs in a row if a Tier 1 or
  Tier 2 story is available.

If every tier fails the checks: publish nothing and report why (never pad).

## 3. Write the article (content/news/<slug>.mdx)

Front matter (copy an existing article):

- `title`: 40–70 characters if possible (110 max). Plain, specific, with the key number. No clickbait.
- `description`: 70–160 characters, the news in one sentence plus why it matters.
- `author`: `Career Change Finder News Desk` (never an invented person).
- `publishedAt`: the **current UTC time** when you publish, `YYYY-MM-DDTHH:MM`. Never backdate or postdate.
- `heroImage`: `/images/news/<slug>.png`, `heroImageAlt` describing every number in the chart,
  `heroImageCaption`: `Chart: Career Change Finder. Data: <agency>, <release>, <period>.`
- `draft: false`.

Body (Markdown only, 450–800 words):

1. Lead paragraph: what happened, the key number, who reported it and when (day and date).
2. Detail: the main figures, with revisions if any. A small table helps.
3. **What it means for career changers**: link 3–6 career pages (`/careers/<slug>`) with their BLS May 2025
   median pay, taken from `data/processed/occupations.json` (`wage.median`, skip `thin` careers and say
   "for the broader group" when `wage.is_group` is true). Link a tool or guide that helps (`/career-change/tool`,
   `/guides/...`, `/research/...`) and earlier news when relevant.
4. What comes next: the date of the next release if the agency lists it (for a data brief: where to go
   next on the site, such as the matching tool or career pages).
5. Last line: `**Sources:** <agency>, [<release name, period>](<official URL>) (released <date>); ...`
   The first link must be the official release (.gov).

Rules: every number must appear in the official release or in our data; state the reference period;
no predictions, no investment advice, no political opinion; no quotes unless copied word for word from the
release with quotation marks; US English; `##` headings only (never `#`).

## 4. Make the lead image

Write `content/news-charts/<slug>.json` (see the existing ones: `kicker`, `title`, `subtitle`, `unit` =
`jobs` | `pct` | `usd` | `millions`, 3–8 `bars`, `source`, optional `note`), then:

```bash
node scripts/news/render_charts.cjs <slug>
```

Open the PNG with Read and check that nothing overlaps or is cut off.

## 5. Check

```bash
python3 scripts/qa/check_news.py --new <slug>
npm run typecheck && npm run lint
npm run build
cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
(cd .next/standalone && PORT=3457 HOSTNAME=127.0.0.1 nohup node server.js >/dev/null 2>&1 &)
npm run qa
python3 scripts/qa/check_sitemaps.py http://127.0.0.1:3457
```

All must pass with 0 errors. Fix and re-run; if a check cannot be fixed, do not publish.
`publishedAt` must still be within 6 hours of now when you commit (update it if the checks took long).

## 6. Publish

```bash
git add content/news/<slug>.mdx content/news-charts/<slug>.json public/images/news/<slug>.png
git -c user.name="dendyarya" -c user.email="dendyarya@users.noreply.github.com" commit -m "News: <headline>

Co-Authored-By: Claude <noreply@anthropic.com>"
git push origin main:main && git push origin main:staging
```

Pushing `main` deploys production (about 10 minutes). Then report, in Indonesian, the headline, the link
`https://careerchangefinder.com/news/<slug>`, and remind the owner to request indexing in Search Console.
Never force-push, never rewrite history, never change code in this task, only the three files above.
