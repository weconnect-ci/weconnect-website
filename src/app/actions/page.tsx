import { ActionsExplorer } from "@/components/actions/ActionsExplorer";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getAchievements, getPage, getSite } from "@/lib/api/queries";
import { ctaKeys, headingKeys, heroKeys } from "@/lib/edit/keys";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("achievements")]);
  return pageMetadata(page.seo, "/actions", site);
}

export default async function ActionsPage() {
  const [site, page, achievements] = await Promise.all([getSite(), getPage("achievements"), getAchievements()]);

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} edit={heroKeys("achievements.hero", content.buttons.length)} />,
        list: (content) => (
          <section className="section" aria-labelledby="actions-title">
            <div className="container">
              <SectionHeading
                id="actions-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
                edit={headingKeys("achievements.list")}
              />
              <ActionsExplorer
                achievements={achievements.data}
                categories={achievements.categories}
                labels={content}
                cardCtaLabel={site.layout.ui.achievement_card_cta}
              />
            </div>
          </section>
        ),
        cta: (content) => <CtaBanner content={content} tagline={site.identity.tagline} edit={ctaKeys("achievements.cta")} />,
      }, page.draftOnly)}
    </>
  );
}
