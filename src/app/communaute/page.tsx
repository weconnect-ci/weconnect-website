import { Board } from "@/components/about/Board";
import { BranchConstellation } from "@/components/branches/BranchConstellation";
import { BranchDetail } from "@/components/branches/BranchDetail";
import { Marquee } from "@/components/motion/Marquee";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPage, getSite } from "@/lib/api/queries";
import { rank } from "@/lib/format";
import { ctaKeys, headingKeys, heroKeys } from "@/lib/edit/keys";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("community")]);
  return pageMetadata(page.seo, "/communaute", site);
}

export default async function CommunityPage() {
  const [site, page] = await Promise.all([getSite(), getPage("community")]);
  const { specialties } = page.collections;

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} edit={heroKeys("community.hero", content.buttons.length)} />,
        constellation: (content) => (
          <section className="section" aria-labelledby="graph-title">
            <div className="container">
              <SectionHeading
                id="graph-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
                lead={content.lead}
                edit={headingKeys("community.constellation")}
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
          <Marquee
            items={specialties.map((s) => s.title)}
            keys={specialties.map((s) => `specialties#${s.id}.title` as const)}
            baseVelocity={1}
            className="marquee-blue"
          />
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
        board: (content) => <Board content={content} members={page.relations.board} prefix="community.board" />,
        cta: (content) => <CtaBanner content={content} tagline={site.identity.tagline} edit={ctaKeys("community.cta")} />,
      }, page.draftOnly)}
    </>
  );
}
