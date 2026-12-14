# Tests: sources, licenses, scoring, limits

All tests run in the browser. Answers are not sent to a server. Data lives in `data/tests`, scoring in `lib/scoring`, unit tests in `lib/scoring/__tests__` (`npm test`). Item wording is checked against the saved official files by `scripts/etl/verify_tests.py`.

## 1. Free Career Test

Two parts, shown as two separate results.

### Part A: O*NET Interest Profiler Short Form (official)

|         |                                                                                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Source  | https://www.onetcenter.org/IPSF.html, items from `Interest_Profiler.pdf` (saved in `data/raw/tests`)                                                                                       |
| Manual  | O*NET Interest Profiler Manual (2021), chapters 3 and 7                                                                                                                                    |
| License | CC BY-ND 4.0 (Option 1 of the O*NET Career Exploration Tools license: copy without changes)                                                                                                |
| Items   | 60 work activities, 10 per RIASEC area, official wording                                                                                                                                   |
| Answers | 0 Strongly Dislike, 1 Dislike, 2 Unsure, 3 Like, 4 Strongly Like (computerized Short Form)                                                                                                 |
| Order   | Two items per area in the order R, I, A, S, E, C, repeated five times. This follows the official form's item sequence and the Manual's rule that areas are presented in R-I-A-S-E-C order. |

**Scoring (Manual ch. 3):** sum per area, 0–40. The three highest areas are the interest code. Ties are shown as ties, and the user picks, as the official form says.

**Career links (Manual ch. 7):** Pearson r between the user's six scores and each career's O*NET Interest profile.

- Best Fit: r ≥ .729 (p < .05, one-tailed, N = 6)
- Great Fit: r ≥ .608 (p < .10)
- Good Fit: r ≥ 0
- Grouped by Job Zone, 10 per Job Zone, sorted by fit, then A–Z.

If every answer is Strongly Dislike, the official retake message is shown.

**Required credit:** "This page includes information from the O*NET Career Exploration Tools by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the CC BY-ND 4.0 license. O*NET® is a trademark of USDOL/ETA." Link to https://www.onetcenter.org/license_tools.html.

**Do not:**

- change item wording, add or remove items, or change the scale labels or scoring;
- call our combined ranking "Interest Profiler results".

Optional: register the use at https://www.onetcenter.org/register.

### Part B: Career Match (our questions)

13 questions about the workday you want. Each answer is a target from 0 to 1, compared with the career's percentile among the 875 careers that have full pages.

| Question                                                                                                                                             | Data used                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Contact with people, serving the public, leading others, outdoors, desk vs. moving, deadlines, physical risk, freedom to decide, routine vs. variety | O*NET Work Context (CX scale, 1–5)           |
| Regular schedule, more than 40 hours                                                                                                                 | O*NET Work Context categories (% of workers) |
| Education you are willing to do                                                                                                                      | Job Zone (used as a filter)                  |
| Importance of pay                                                                                                                                    | BLS median pay. Group wages are left out.    |

**Scoring:**

- Fit for each question = 1 − |target − percentile|.
- "Doesn't matter" counts 0. "Pay very important" counts 1.5.
- Career Match = weighted mean of the fits, from 0 to 100.

**Our combined ranking:** 60% interest fit (Interest Profiler r, negative values set to 0) plus 40% Career Match. Careers above the chosen Job Zone are left out. This ranking is ours and is labelled that way.

## 2. Big Five Personality Test

|         |                                                                                                             |
| ------- | ----------------------------------------------------------------------------------------------------------- |
| Source  | IPIP Big-Five Factor Markers, 50-item sample questionnaire, https://ipip.ori.org/new_ipip-50-item-scale.htm |
| License | Public domain (the IPIP site allows any use, including edits). We keep the official wording and order.      |
| Answers | 1 Very Inaccurate to 5 Very Accurate                                                                        |
| Factors | Extraversion, Agreeableness, Conscientiousness, Emotional Stability, Intellect/Imagination (Openness)       |

**Scoring (IPIP scoring instructions):**

- +keyed items count 1–5. −keyed items count 6 minus the answer.
- Sum of the 10 items per factor gives a score from 10 to 50.
- Bands: low 10–23, medium 24–36, high 37–50. The bands are equal thirds of the possible range, **not population norms**, and the results page says so.

We do not use the name "NEO", MBTI types, or any clinical wording.

**Careers per trait (result pages, our mapping):** each trait is linked to two O*NET 31.0 Work Styles (Impact scale, as percentiles across careers): Extraversion = Social Orientation + Leadership Orientation; Agreeableness = Cooperation + Empathy; Conscientiousness = Attention to Detail + Dependability; Emotional Stability = Stress Tolerance + Self-Control; Openness = Intellectual Curiosity + Innovation. High pages list the 15 careers with the highest values. Low pages list the 15 lowest among careers that usually need training (Job Zone 3+), so the list is not only entry-level work. Built by `scripts/etl/build_tests.py` into `data/tests/trait-pages.json`.

**Results screen:** leads with the highest-scoring trait (if every score is below the middle, the most extreme one). Results can be shared as `#s=E-A-C-ES-O` in the URL hash, which never reaches our server.

## 3. College Major Quiz

- Uses all 60 Interest Profiler items, plus the 20 IPIP items for Openness and Conscientiousness.
- **Major profile:** the average O*NET Interest profile and work-style values of the careers that the NCES CIP–SOC crosswalk links to that major.
  - Openness ↔ O*NET Work Styles Intellectual Curiosity and Innovation.
  - Conscientiousness ↔ O*NET Work Styles Attention to Detail and Dependability.
  - Both use the Impact scale (WI), turned into percentiles.
- **Score:**
  - 70% interest fit, 15% Openness fit, 15% Conscientiousness fit.
  - The score is then multiplied by n / (n + 1), where n is the number of linked careers. This keeps a major linked to only one career from ranking first on a thin profile.
  - The top 15 majors are shown.

## 4. Career Change Readiness Quiz (our questions)

10 questions about money, time, support, target clarity, research, skills, training, health insurance and resume. Each answer scores 0–3 points, for a total of 0–30.

| Points | Level         |
| ------ | ------------- |
| 0–13   | Plan first    |
| 14–22  | Getting ready |
| 23–30  | Ready to move |

Any answer worth 0 or 1 adds its tip to the action plan. This is a planning checklist, not a scientific test, and the page says so.

## 5. In-Depth Big Five Test (/in-depth-personality-test)

|         |                                                                                                                                                                                                                     |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Items   | Johnson's (2014) 120-item IPIP facet inventory, public domain: 120 statements, 4 per facet, 30 facets in 5 domains, text and keys unchanged (`data/tests/big-five-ipip120.json`; source and check in `source_note`) |
| Scale   | IPIP's 1–5 accuracy scale; −keyed items count 6 minus the answer                                                                                                                                                    |
| Scores  | facet = 4 items (4–20), domain = 24 items (24–120), shown 0–100 within the possible range; bands are thirds (0–33 low, 34–66 average, 67–100 high). No population norms, so not percentiles                         |
| Careers | our own facet → O*NET Work Style map (`work_style_map`), style position = mean of its facets (Stress Tolerance = low Anxiety + low Vulnerability), then the Work Style Test matching                                |
| Share   | `#f=` + 30 two-digit facet sums                                                                                                                                                                                     |
| Code    | `lib/scoring/bigFive120.ts`, `components/tests/BigFive120Test.tsx`, tests in `lib/scoring/__tests__/bigFive120.test.ts`                                                                                             |

The site never calls it "NEO" (NEO PI-R is a trademark); it is "a 120-item facet inventory by John A. Johnson".

## 5b. Career Profile (/career-profile)

Combines saved results (browser only, `lib/resultsStore.ts`, key `ccf-results-v1`) from the Free Career Test (interests), Work Style Test (work styles; the In-Depth Big Five fills in when the Work Style Test is missing) and Work Motivation Test (motivation). Each part ranks every career; ranks become percentiles (0–100) and the overall score is their mean (`lib/scoring/profileMatch.ts`). A career needs data for every part taken. Tests save only when finished on the device, not when a shared link is opened.

## 5c. Leadership, Communication, Conflict and Team Role tests (our questions)

One data file (`data/tests/style-tests.json`), one scorer (`lib/scoring/styleTests.ts`), one component (`components/tests/StyleTest.tsx`), four pages. 3 statements per scale (one reversed), 3–15 per scale. Each scale lists O*NET 31.0 elements (`skill:` Skills importance from `data/processed/skills.json`, `attr:` Work Context percentiles from `career-attributes.json`, `riasec:` interest scores; `!` = low is a fit). `/style-tests-data.json` turns every element into a percentile across careers; a career's value for a scale is the mean of its elements; fit = weighted mean with weight (position)², as in the Work Motivation Test. Leadership 4 scales (Directing, Coaching, Collaborating, Inspiring), Communication 4 (Direct, Expressive, Analytical, Supportive), Conflict 5 (the five classic modes; not the commercial Thomas-Kilmann instrument), Team Role 6 (our own roles; not Belbin). Share hashes `#l=`, `#c=`, `#k=`, `#r=`.

### 5d. DISC, Enneagram and Emotional Intelligence tests (our questions)

Same data file, scorer and component as 5c; the scorer takes k statements per scale (score k–5k, position (score − k)/4k). DISC (`/disc-personality-test`, `#d=`): 4 scales × 6 statements (2 reversed), from Marston's public model; never written "DiSC" (Wiley trademark). Enneagram (`/enneagram-test`, `#e=`): 9 types × 4 statements (1 reversed), our own type names (not the Riso-Hudson names, not the RHETI); the result shows the type and the higher-scoring neighbor as the wing (e.g. 1w9). Emotional Intelligence (`/emotional-intelligence-test`, `#q=`): 4 areas × 5 statements (2 reversed), the Salovey–Mayer/Goleman four-area model; not the MSCEIT. `attr:extraversion`, `agreeableness`, `conscientiousness`, `emotional-stability`, `openness` are the O*NET Work Styles percentiles listed under the Big Five test.

### 5d2. Personal Values, Skills Assessment, Learning Style and Job Satisfaction (our questions)

Same data file and scorer as 5c. Personal Values (`/personal-values-test`, `#v=`): Schwartz's ten values × 3 statements (1 reversed). Skills Assessment (`/skills-assessment-test`, `#s=`): one self-rating per O*NET 31.0 skill in `data/processed/skills.json` (25 skills; k = 1, score 1–5), each matched with `skill:<name>`. Learning Style (`/learning-style-test`, `#n=`): 4 preferences × 4 statements; no career features, so `StyleTest` shows training tips (`tips`) and the Pashler et al. (2008) caveat instead of careers; not VARK. Job Satisfaction (`/job-satisfaction-test`, `#j=`, `components/tests/JobSatisfactionTest.tsx`): 7 areas × 3 statements (1 reversed); overall % = mean position; ≥67 satisfied, ≥45 mixed; areas below the middle get a next-step link; low "work itself" points to the career, low manager/coworkers/security only to the workplace.

### 5f. Aptitude practice tests (our questions)

`data/tests/aptitude.json`, built by `scripts/etl/build_aptitude.py` (fixed seeds); scorer `lib/scoring/aptitude.ts`; component `components/tests/AptitudeTest.tsx`; 12 pages (`/reasoning-test`, `/numerical-reasoning-test`, `/verbal-reasoning-test`, `/logical-reasoning-test`, `/number-series-test`, `/abstract-reasoning-test`, `/spatial-reasoning-test`, `/diagrammatic-reasoning-test`, `/error-checking-test`, `/mechanical-reasoning-test`, `/critical-thinking-test`, `/situational-judgement-test`). Generated questions have answers computed and checked in the script: numerical tables, number series, figure series (distractors change one attribute, with rotational symmetry taken into account), mental rotation (shapes asserted to be chiral, distractors are mirror images), symbol processes, error checking, gears/levers/pulleys, and ordering puzzles (brute-force solver keeps only puzzles with exactly one solution). Verbal, critical thinking, situational judgement, syllogism and analogy items are hand-written. No norms: results show the raw score, time and an explanation per question, never an IQ or percentile. Share hash `#a=` (chosen option per question, `x` = none) plus `.seconds`. Career list: top 8 careers by the test's O*NET features (same for every score).

### 5e. 16 Types Personality Test (our questions)

`data/tests/type-test.json`, `lib/scoring/typeTest.ts`, `components/tests/TypeTest.tsx`, page `/16-types-personality-test`, hash `#t=` (four sums 8–40). Jung's four preference pairs (E/I, S/N, T/F, J/P), 8 statements each, 4 toward each side. Share toward the first side = (sum − 8)/32; letter = side above 50% (a tie goes to the second side); within 7 points of 50% is shown as borderline. Careers: features of the preferred side only (same element syntax as 5c), weight (2·|share − 0.5|)². Not the MBTI and no 16Personalities-style nicknames.

## 6. Work Style Test (our questions)

|         |                                                                                                                                                                                                               |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data    | `data/tests/work-style-test.json`, scoring in `lib/scoring/workTests.ts`                                                                                                                                      |
| Items   | 30 statements we wrote, 3 per style; the third statement of each style is reverse-keyed                                                                                                                       |
| Answers | 1 Very unlike me to 5 Very like me                                                                                                                                                                            |
| Styles  | 10 O*NET 31.0 Work Styles: Attention to Detail, Cautiousness, Intellectual Curiosity, Innovation, Cooperation, Empathy, Social Orientation, Leadership Orientation, Achievement Orientation, Stress Tolerance |

Left out on purpose: Dependability and Integrity (almost everyone rates themselves high, and O*NET lists them for most careers), plus styles that O*NET lists as top five for very few careers.

**Scoring:** sum per style, 3–15 ("-" statements count 6 minus the answer). Results are ordered by score; no bands, no norms.

**Career links:** `/work-style-data.json` serves each full-page career with its five most important O*NET 31.0 Work Styles (from `occupations.json`). For every measured style a career lists, fit += (your position − 0.5) × ln(careers ÷ careers listing that style). A career is shown only if fit > 0 and it lists at least one style you scored 11+ on. Top 12, ties by higher pay, then A–Z.

## 7. Work Motivation Test (our questions)

|       |                                                                               |
| ----- | ----------------------------------------------------------------------------- |
| Data  | `data/tests/work-motivation-test.json`, scoring in `lib/scoring/workTests.ts` |
| Items | 24 statements we wrote, 3 per motivator, rated 1 Not important to 5 Essential |

O*NET 31.0 no longer offers the Work Importance Locator (retired June 3, 2024), so this is our own short test. Each motivator is linked to data we already have, as a percentile across the 875 full-page careers (`/career-test-data.json`):

| Motivator           | Data                                                                      |
| ------------------- | ------------------------------------------------------------------------- |
| Independence        | Work Context: Freedom to Make Decisions                                   |
| Leading others      | Work Context: Coordinate or Lead Others                                   |
| Helping people      | O*NET Interests: Social (OI), as a percentile                             |
| Creativity          | O*NET Interests: Artistic (OI), as a percentile                           |
| Earnings            | BLS median pay (group wages left out)                                     |
| Stability           | mean of Regular schedule share and (1 − share working more than 40 hours) |
| Variety             | 1 − Importance of Repeating Same Tasks                                    |
| Working with people | Work Context: Contact With Others                                         |

**Fit (0–100):** weighted mean of the career's percentiles, weight = (your position)², so a low rating means "matters less", never "avoid". Missing values are skipped. Optional Job Zone limit. Top 12, ties by higher pay, then A–Z. "Strong on" lists your top three motivators (above the middle) where the career is in the top third.

## Limits shown on every results page

- These tools help you explore. They are not a diagnosis, a hiring test, or career, financial or psychological advice.
- Career data describes typical workers (O*NET) and median pay (BLS, May 2025), not a job offer.
- Our own questions (Career Match, Career Change Quiz, Work Style, Work Motivation, Leadership, Communication, Conflict and Team Role tests) have not been scientifically validated.
