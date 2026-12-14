import fs from "node:fs";
import path from "node:path";
import st from "@/data/tests/style-tests.json";
import tt from "@/data/tests/type-test.json";
import apt from "@/data/tests/aptitude.json";
import { percentiles } from "@/lib/scoring/workTests";

export const dynamic = "force-static";

const read = <T>(...p: string[]) => JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", ...p), "utf8")) as T;

/**
 * Careers for the style tests (Leadership, Communication, Conflict, Team Role, DISC, Enneagram, Emotional
 * Intelligence) and the 16 Types test: every O*NET element the tests use,
 * as a percentile (0-1) across careers with a full page. Skills: O*NET 31.0 Skills importance; attr: Work
 * Context percentiles (already 0-1); riasec: O*NET interest scores.
 */
export function GET() {
  const ca = read<{
    careers: {
      slug: string;
      title: string;
      job_zone: number | null;
      riasec: Record<string, number> | null;
      median: number | null;
      wage_is_group?: boolean;
      attrs: Record<string, number | null>;
    }[];
  }>("tests", "career-attributes.json").careers;
  const skills = read<Record<string, Record<string, number>>>("processed", "skills.json");

  const features = new Set<string>();
  for (const t of Object.values(st.tests))
    for (const s of t.scales) for (const f of s.features) features.add(f.replace("!", ""));
  for (const d of tt.dims) for (const f of [...d.a.features, ...d.b.features]) features.add(f.replace("!", ""));
  for (const t of Object.values(apt.tests)) for (const f of t.features) features.add(f.replace("!", ""));

  const cols: Record<string, (number | null)[]> = {};
  for (const f of features) {
    const [kind, name] = f.split(":") as [string, string];
    if (kind === "attr") cols[f] = ca.map((c) => c.attrs[name] ?? null);
    else if (kind === "skill") cols[f] = percentiles(ca.map((c) => skills[c.slug]?.[name] ?? null));
    else if (kind === "riasec") cols[f] = percentiles(ca.map((c) => c.riasec?.[name] ?? null));
    else throw new Error(`style-tests: unknown feature ${f}`);
  }
  const careers = ca.map((c, i) => ({
    slug: c.slug,
    title: c.title,
    job_zone: c.job_zone,
    median: c.wage_is_group ? null : c.median,
    f: Object.fromEntries(
      [...features].map((f) => [f, cols[f]![i] == null ? null : Math.round(cols[f]![i]! * 1000) / 1000]),
    ),
  }));
  return Response.json(careers, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
