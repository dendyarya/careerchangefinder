import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-static";

interface Occ {
  slug: string;
  title: string;
  thin: boolean;
  wage: { median: number | null; is_group: boolean } | null;
}

/** Careers with a full page and BLS May 2025 national median pay (annual), for the salary calculators. */
export function GET() {
  const occ = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "data", "processed", "occupations.json"), "utf8"),
  ) as Occ[];
  const rows = occ
    .filter((c) => !c.thin && c.wage?.median)
    .map((c) => ({ s: c.slug, t: c.title, m: c.wage!.median!, g: c.wage!.is_group ? 1 : 0 }))
    .sort((a, b) => a.m - b.m || a.t.localeCompare(b.t));
  return Response.json(rows);
}
