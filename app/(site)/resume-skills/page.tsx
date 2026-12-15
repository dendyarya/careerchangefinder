import { AdSlot } from "@/components/AdSlot";
import {
  Breadcrumbs,
  FaqSection,
  JsonLd,
  PageTitle,
  RelatedLinks,
  SourcesBox,
  UpdatedLine,
} from "@/components/page/Common";
import { ResumeSkills } from "@/components/tools/ResumeSkills";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "Resume Skills Finder: Skills to Put on Your Resume",
  description:
    "Find the skills to put on a resume for any job, from official O*NET data: top skills, knowledge, work styles and real duties to turn into bullets. Free.",
  path: "/resume-skills",
});

export default function Page() {
  return (
    <div className="mx-auto flex max-w-[1312px] flex-col gap-10 px-4 pt-8 pb-[88px] md:px-8">
      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: "Resume Skills Finder" }]} />
      <section className="flex max-w-[920px] flex-col gap-[18px]">
        <PageTitle before="Resume Skills " highlight="Finder" />
        <p className="m-0 text-lead">
          Not sure which skills to put on your resume? Pick the job you are applying for. We show the skills and
          knowledge that matter most in that job, according to the U.S. Department of Labor&rsquo;s O*NET database, plus
          real duties you can turn into strong bullet points.
        </p>
        <UpdatedLine sources="O*NET 31.0 Skills, Knowledge, Work Styles and Tasks" />
      </section>
      <ResumeSkills />
      <AdSlot size="leaderboard" id="resume-skills-mid" />
      <FaqSection
        title="About resume skills"
        items={[
          {
            q: "What skills should I put on my resume?",
            a: "The skills the job actually needs that you can prove. Start with the skills rated most important for the job (shown first), keep the ones you have used, and back each with an example in your experience section. Mirror the wording of the job ad where it is true for you.",
          },
          {
            q: "Where do these skills come from?",
            a: "From O*NET 31.0, the U.S. Department of Labor's database of occupations. For every job, O*NET rates how important each skill and knowledge area is on a scale of 1 to 5 (skills are rated by trained occupational analysts, knowledge by workers in the job). We show those rated 3 or higher, up to 12.",
          },
          {
            q: "What is the difference between skills and knowledge?",
            a: "Skills are things you do, such as negotiation or troubleshooting. Knowledge is what you know, such as accounting or medicine. Many resumes list both: skills in a skills section, knowledge in your summary or experience.",
          },
          {
            q: "How do I turn a duty into a strong resume bullet?",
            a: "Start with an action verb, say what you did and add a result with a number. “Maintain records” becomes “Kept records for 40+ clients a week with zero audit findings.” Employers look for results, not task lists.",
          },
          {
            q: "I am changing careers. Which skills should I lead with?",
            a: "Lead with transferable skills that both your old and new job rate as important. Our Transferable Skills Finder compares two jobs side by side and shows which skills carry over.",
          },
        ]}
      />
      <RelatedLinks
        links={[
          { label: "Transferable Skills Finder", href: "/transferable-skills" },
          { label: "How to write a career change resume", href: "/guides/career-change-resume" },
          { label: "Skills Assessment Test", href: "/skills-assessment-test" },
        ]}
        cta={{ label: "Find careers that fit your skills", href: "/career-change/tool" }}
      />
      <SourcesBox>
        Skills, knowledge, work styles, tasks and alternate titles: O*NET 31.0 Database, U.S. Department of Labor,
        Employment and Training Administration (USDOL/ETA), used under the CC BY 4.0 license. O*NET&reg; is a trademark
        of USDOL/ETA.
      </SourcesBox>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Resume Skills Finder",
          url: `${SITE.url}/resume-skills`,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
    </div>
  );
}
