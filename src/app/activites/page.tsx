import { ActivityScrolly } from "@/components/activities/ActivityScrolly";
import { Partners } from "@/components/home/Partners";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Icon } from "@/components/ui/Icon";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPage, getSite } from "@/lib/api/queries";
import { Editable } from "@/components/edit/Editable";
import { ctaKeys, headingKeys, heroKeys } from "@/lib/edit/keys";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("activities")]);
  return pageMetadata(page.seo, "/activites", site);
}

export default async function ActivitiesPage() {
  const [site, page] = await Promise.all([getSite(), getPage("activities")]);

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} edit={heroKeys("activities.hero", content.buttons.length)} />,
        list: (content) => (
          <section className="section" aria-labelledby="activities-list-title">
            <div className="container">
              <SectionHeading
                id="activities-list-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
                edit={headingKeys("activities.list")}
              />
              <ActivityScrolly activities={page.collections.activities} />
            </div>
          </section>
        ),
        agenda: (content) => (
          <section className="section section-fog" aria-labelledby="agenda-title">
            <div className="container agenda">
              <SectionHeading
                id="agenda-title"
                kicker={content.kicker}
                title={content.title}
                lead={content.lead}
                edit={headingKeys("activities.agenda")}
              />
              <Reveal className="agenda-card" delay={0.15}>
                <span className="agenda-pulse" aria-hidden="true">
                  <Icon name="calendar" className="icon-lg" />
                </span>
                <div>
                  <Editable as="h3" k="activities.agenda.card_title" value={content.card_title} />
                  <Editable as="p" k="activities.agenda.card_text" value={content.card_text} />
                </div>
                <ButtonLink
                  href={content.button_href}
                  variant="blue"
                  edit={{ label: "activities.agenda.button_label", href: "activities.agenda.button_href" }}
                >
                  {content.button_label}
                </ButtonLink>
              </Reveal>
            </div>
          </section>
        ),
        // Hidden on this page at first (Q19); absent while there is no published partner.
        partners: (content) => <Partners content={content} partners={page.collections.partners ?? []} prefix="activities.partners" />,
        cta: (content) => <CtaBanner content={content} tagline={site.identity.tagline} edit={ctaKeys("activities.cta")} />,
      }, page.draftOnly)}
    </>
  );
}
