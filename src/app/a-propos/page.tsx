import { Positioning } from "@/components/about/Positioning";
import { Timeline } from "@/components/about/Timeline";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Icon } from "@/components/ui/Icon";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPage, getSite } from "@/lib/api/queries";
import { rank } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("about")]);
  return pageMetadata(page.seo, "/a-propos", site);
}

export default async function AboutPage() {
  const [site, page] = await Promise.all([getSite(), getPage("about")]);
  const { collections } = page;

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} />,
        story: (content) => (
          <section className="section" aria-labelledby="story-title">
            <div className="container">
              <SectionHeading
                id="story-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
              />
              <Timeline steps={collections.story_steps} />
            </div>
          </section>
        ),
        origin: (content) => (
          <section className="origin-photo" aria-labelledby="origin-title">
            <div className="container">
              <Photo
                media={content.image}
                className="origin-photo-frame"
                sizes="(min-width: 1280px) 1280px, 100vw"
                parallax={60}
              />
              <div className="origin-photo-caption">
                <h2 id="origin-title">{content.title}</h2>
                <p>{content.text}</p>
              </div>
            </div>
          </section>
        ),
        positioning: (content) => <Positioning content={content} />,
        vision: (content) => (
          <section className="section vision" aria-labelledby="vision-title">
            <div className="container">
              <h2 className="kicker" id="vision-title">
                <span className="kicker-line" aria-hidden="true" />
                {content.kicker}
              </h2>
              <ScrollWords className="manifesto-text" accents={content.text_accents} text={content.text} />
            </div>
          </section>
        ),
        mission: (content) => (
          <section className="section section-blue" aria-labelledby="mission-title">
            <div className="container">
              <SectionHeading
                id="mission-title"
                tone="light"
                kicker={content.kicker}
                title={content.title}
                lead={content.lead}
              />
              <Stagger className="mission-grid" stagger={0.08}>
                {collections.mission_items.map((item, i) => (
                  <StaggerItem key={item.id} className="mission-card">
                    <span className="mission-card-index">{rank(i)}</span>
                    <Icon name={item.icon} className="icon-md" />
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </section>
        ),
        values: (content) => (
          <section className="section" aria-labelledby="values-title">
            <div className="container">
              <SectionHeading
                id="values-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
              />
              <Stagger as="ul" className="values">
                {collections.values.map((v, i) => (
                  <StaggerItem as="li" key={v.id} className="value-row">
                    <span className="value-index">{rank(i)}</span>
                    <h3>{v.title}</h3>
                    <p>{v.text}</p>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </section>
        ),
        // Board (consigne 13): section not drawn yet, its list is empty today.
        board: () => null,
        cta: (content) => <CtaBanner content={content} tagline={site.identity.tagline} />,
      })}
    </>
  );
}
