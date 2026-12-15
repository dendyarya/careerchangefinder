import fs from "node:fs";
import path from "node:path";

// Static JSON per career: O*NET 31.0 skills, knowledge, work styles and tasks for the Resume Skills Finder.
export const dynamicParams = false;

interface Named {
  name: string;
  value: number;
}
interface Occ {
  slug: string;
  title: string;
  thin: boolean;
  tasks: string[];
  transferable_skills: Named[];
  essential_skills: Named[];
  knowledge: Named[];
  work_styles: string[];
  alt_titles: string[];
}

const occs = () =>
  (
    JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "processed", "occupations.json"), "utf8")) as Occ[]
  ).filter((o) => !o.thin && o.tasks?.length);

export function generateStaticParams() {
  return occs().map((o) => ({ file: `${o.slug}.json` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const slug = (await params).file.replace(/\.json$/, "");
  const o = occs().find((x) => x.slug === slug);
  if (!o) return new Response("Not found", { status: 404 });
  const skills = [...(o.essential_skills ?? []), ...(o.transferable_skills ?? [])]
    .filter((s, i, a) => a.findIndex((x) => x.name === s.name) === i)
    .sort((a, b) => b.value - a.value);
  return Response.json(
    {
      slug,
      title: o.title,
      skills,
      knowledge: (o.knowledge ?? []).slice().sort((a, b) => b.value - a.value),
      styles: o.work_styles ?? [],
      tasks: o.tasks.slice(0, 12),
      titles: (o.alt_titles ?? []).slice(0, 8),
    },
    { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } },
  );
}
