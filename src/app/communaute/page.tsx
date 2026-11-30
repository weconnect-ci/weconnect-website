import { BranchConstellation } from "@/components/branches/BranchConstellation";
import { BranchDetail } from "@/components/branches/BranchDetail";
import { Marquee } from "@/components/motion/Marquee";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPage, getSite } from "@/lib/content-source";
import { rank } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";

export async function generateMetadata() {
  return pageMetadata((await getPage("community")).seo, "/communaute");
}

export default async function CommunityPage() {
  const [site, page] = await Promise.all([getSite(), getPage("community")]);
  const { specialties } = page.collections;

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} />,
        constellation: (content) => (
          <section className="section" aria-labelledby="graph-title">
            <div className="container">
              <SectionHeading
                id="graph-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
                lead={content.lead}
              />
              <BranchConstellation
                specialties={specialties}
                idleTitle={content.idle_title}
                idleText={content.idle_text}
              />
            </div>
          </section>
        ),
        marquee: () => (
          <Marquee items={specialties.map((s) => s.title)} baseVelocity={1} className="marquee-blue" />
        ),
        specialties: (content) =>
          specialties.map((specialty, i) => (
            <BranchDetail
              key={specialty.slug}
              branch={specialty}
              number={rank(i)}
              kickerPrefix={content.kicker_prefix}
              focusTitle={content.focus_title}
              flip={i % 2 === 1}
            />
          )),
        cta: (content) => <CtaBanner content={content} tagline={site.identity.tagline} />,
      })}
    </>
  );
}
