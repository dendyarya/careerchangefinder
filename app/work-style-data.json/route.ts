import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-static";

/** Careers with a full page and their five most important O*NET 31.0 Work Styles, for the Work Style Test. */
export function GET() {
  const occ = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "data", "processed", "occupations.json"), "utf8"),
  ) as {
    slug: string;
    title: string;
    thin: boolean;
    work_styles: string[];
    wage: { median: number | null; is_group: boolean } | null;
  }[];
  const careers = occ
    .filter((o) => !o.thin && o.work_styles.length > 0)
    .map((o) => ({
      slug: o.slug,
      title: o.title,
      median: o.wage && !o.wage.is_group ? o.wage.median : null,
      styles: o.work_styles,
    }));
  return Response.json(careers, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
