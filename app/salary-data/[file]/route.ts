import fs from "node:fs";
import path from "node:path";
import { careerChangeSources } from "@/lib/data/server";

// Static JSON per career: BLS OEWS May 2025 pay percentiles, national and by state -> /salary-data/<slug>.json
export const dynamicParams = false;

interface Occ {
  slug: string;
  title: string;
  thin: boolean;
  wage: {
    median: number | null;
    p10: number | null;
    p25: number | null;
    p75: number | null;
    p90: number | null;
    is_group: boolean;
    bls_title: string;
    top_coded?: boolean;
  } | null;
}
type StateRow = {
  state: string;
  abbr: string;
  median: number | null;
  p10: number | null;
  p25: number | null;
  p75: number | null;
  p90: number | null;
};

const dir = path.join(process.cwd(), "data", "processed");
const occs = () =>
  (JSON.parse(fs.readFileSync(path.join(dir, "occupations.json"), "utf8")) as Occ[]).filter(
    (o) => !o.thin && o.wage?.median,
  );

export function generateStaticParams() {
  return occs().map((o) => ({ file: `${o.slug}.json` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const slug = (await params).file.replace(/\.json$/, "");
  const o = occs().find((x) => x.slug === slug);
  if (!o) return new Response("Not found", { status: 404 });
  const w = o.wage!;
  let states: StateRow[] = [];
  const f = path.join(dir, "wages", `${slug}.json`);
  if (fs.existsSync(f))
    states = ((JSON.parse(fs.readFileSync(f, "utf8")) as { states?: StateRow[] }).states ?? [])
      .filter((s) => s.median)
      .map(({ state, abbr, median, p10, p25, p75, p90 }) => ({ state, abbr, median, p10, p25, p75, p90 }))
      .sort((a, b) => a.state.localeCompare(b.state));
  return Response.json(
    {
      slug,
      title: o.title,
      group: w.is_group ? w.bls_title : null,
      fromPage: careerChangeSources().includes(slug),
      national: { median: w.median, p10: w.p10, p25: w.p25, p75: w.p75, p90: w.p90 },
      states,
    },
    { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } },
  );
}
