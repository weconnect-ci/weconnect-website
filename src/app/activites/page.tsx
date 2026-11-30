import { ActivityScrolly } from "@/components/activities/ActivityScrolly";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Icon } from "@/components/ui/Icon";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPage, getSite } from "@/lib/content-source";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";

export async function generateMetadata() {
  return pageMetadata((await getPage("activities")).seo, "/activites");
}

export default async function ActivitiesPage() {
  const [site, page] = await Promise.all([getSite(), getPage("activities")]);

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} />,
        list: (content) => (
          <section className="section" aria-labelledby="activities-list-title">
            <div className="container">
              <SectionHeading
                id="activities-list-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
              />
              <ActivityScrolly activities={page.collections.activities} />
            </div>
          </section>
        ),
        agenda: (content) => (
          <section className="section section-fog" aria-labelledby="agenda-title">
            <div className="container agenda">
              <SectionHeading id="agenda-title" kicker={content.kicker} title={content.title} lead={content.lead} />
              <Reveal className="agenda-card" delay={0.15}>
                <span className="agenda-pulse" aria-hidden="true">
                  <Icon name="calendar" className="icon-lg" />
                </span>
                <div>
                  <h3>{content.card_title}</h3>
                  <p>{content.card_text}</p>
                </div>
                <ButtonLink href={content.button.href} variant="blue">
                  {content.button.label}
                </ButtonLink>
              </Reveal>
            </div>
          </section>
        ),
        cta: (content) => <CtaBanner content={content} tagline={site.identity.tagline} />,
      })}
    </>
  );
}
