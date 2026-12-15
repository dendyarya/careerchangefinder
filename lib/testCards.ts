/**
 * Share cards for the free tests: /og/<test path>.png shows the test name and question count. A fixed list,
 * so the image route only renders cards for real test pages.
 */
export const TEST_CARDS: Record<string, { title: string; questions: number; eyebrow: string }> = {
  "/career-test": { title: "Free Career Test", questions: 73, eyebrow: "Free career test" },
  "/college-major-quiz": { title: "College Major Quiz", questions: 80, eyebrow: "Free college quiz" },
  "/big-five-personality-test": { title: "Big Five Personality Test", questions: 50, eyebrow: "Free personality test" },
  "/in-depth-personality-test": {
    title: "In-Depth Big Five Personality Test",
    questions: 120,
    eyebrow: "Free personality test",
  },
  "/16-types-personality-test": { title: "16 Types Personality Test", questions: 32, eyebrow: "Free personality test" },
  "/disc-personality-test": { title: "DISC Personality Test", questions: 24, eyebrow: "Free personality test" },
  "/enneagram-test": { title: "Enneagram Test", questions: 36, eyebrow: "Free personality test" },
  "/emotional-intelligence-test": {
    title: "Emotional Intelligence Test",
    questions: 20,
    eyebrow: "Free personality test",
  },
  "/work-style-test": { title: "Work Style Test", questions: 30, eyebrow: "Free work test" },
  "/work-motivation-test": { title: "Work Motivation Test", questions: 24, eyebrow: "Free work test" },
  "/leadership-style-test": { title: "Leadership Style Test", questions: 12, eyebrow: "Free work test" },
  "/communication-style-test": { title: "Communication Style Test", questions: 12, eyebrow: "Free work test" },
  "/conflict-style-test": { title: "Conflict Style Test", questions: 15, eyebrow: "Free work test" },
  "/team-role-test": { title: "Team Role Test", questions: 18, eyebrow: "Free work test" },
  "/personal-values-test": { title: "Personal Values Test", questions: 30, eyebrow: "Free career test" },
  "/skills-assessment-test": { title: "Skills Assessment Test", questions: 25, eyebrow: "Free career test" },
  "/job-satisfaction-test": { title: "Job Satisfaction Test", questions: 21, eyebrow: "Free career test" },
  "/learning-style-test": { title: "Learning Style Test", questions: 16, eyebrow: "Free career test" },
  "/reasoning-test": { title: "General Reasoning Test", questions: 20, eyebrow: "Free aptitude test" },
  "/numerical-reasoning-test": { title: "Numerical Reasoning Test", questions: 12, eyebrow: "Free aptitude test" },
  "/verbal-reasoning-test": { title: "Verbal Reasoning Test", questions: 12, eyebrow: "Free aptitude test" },
  "/logical-reasoning-test": { title: "Logical Reasoning Test", questions: 12, eyebrow: "Free aptitude test" },
  "/number-series-test": { title: "Number Series Test", questions: 15, eyebrow: "Free aptitude test" },
  "/abstract-reasoning-test": { title: "Abstract Reasoning Test", questions: 12, eyebrow: "Free aptitude test" },
  "/spatial-reasoning-test": { title: "Spatial Reasoning Test", questions: 10, eyebrow: "Free aptitude test" },
  "/diagrammatic-reasoning-test": {
    title: "Diagrammatic Reasoning Test",
    questions: 10,
    eyebrow: "Free aptitude test",
  },
  "/error-checking-test": { title: "Error Checking Test", questions: 10, eyebrow: "Free aptitude test" },
  "/mechanical-reasoning-test": { title: "Mechanical Reasoning Test", questions: 11, eyebrow: "Free aptitude test" },
  "/critical-thinking-test": { title: "Critical Thinking Test", questions: 10, eyebrow: "Free aptitude test" },
  "/situational-judgement-test": { title: "Situational Judgement Test", questions: 8, eyebrow: "Free aptitude test" },
};

/** Share cards for the free tools: name plus the data they use. */
export const TOOL_CARDS: Record<string, { title: string; eyebrow: string; stat: { label: string; value: string } }> = {
  "/tools": {
    title: "Free Career Tools and Salary Calculators",
    eyebrow: "Free tools",
    stat: { label: "Data", value: "BLS + O*NET" },
  },
  "/salary-to-hourly-calculator": {
    title: "Salary to Hourly Calculator",
    eyebrow: "Free calculator",
    stat: { label: "Full-time hours a year", value: "2,080" },
  },
  "/am-i-underpaid": {
    title: "Am I Underpaid? Salary Checker",
    eyebrow: "Free salary tool",
    stat: { label: "Wage data", value: "BLS May 2025" },
  },
  "/cost-of-living-calculator": {
    title: "Cost of Living Calculator by State",
    eyebrow: "Free calculator",
    stat: { label: "Price levels", value: "BEA 2025" },
  },
  "/raise-calculator": {
    title: "Raise Calculator",
    eyebrow: "Free calculator",
    stat: { label: "Inflation, 12 months to Nov 2026", value: "3.7%" },
  },
  "/overtime-calculator": {
    title: "Overtime Calculator",
    eyebrow: "Free calculator",
    stat: { label: "Federal overtime rate", value: "1.5×" },
  },
  "/job-offer-calculator": {
    title: "Job Offer Comparison Calculator",
    eyebrow: "Free calculator",
    stat: { label: "Compares", value: "2 offers" },
  },
  "/career-change-calculator": {
    title: "Career Change Calculator: When Will It Pay Off?",
    eyebrow: "Free calculator",
    stat: { label: "Pay data", value: "BLS May 2025" },
  },
  "/resume-skills": {
    title: "Resume Skills Finder",
    eyebrow: "Free resume tool",
    stat: { label: "Skills data", value: "O*NET 31.0" },
  },
};
