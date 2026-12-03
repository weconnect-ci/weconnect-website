import { Board } from "@/components/about/Board";
import { Positioning } from "@/components/about/Positioning";
import { Editable } from "@/components/edit/Editable";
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
import { ctaKeys, headingKeys, heroKeys } from "@/lib/edit/keys";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("about")]);
  return pageMetadata(page.seo, "/a-propos", site);
}

export default async function AboutPage() {
  const [site, page] = await Promise.all([getSite(), getPage("about")]);
  const { collections, relations } = page;

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} edit={heroKeys("about.hero", content.buttons.length)} />,
        story: (content) => (
          <section className="section" aria-labelledby="story-title">
            <div className="container">
              <SectionHeading
                id="story-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
                edit={headingKeys("about.story")}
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
                edit="about.origin.image"
              />
              <div className="origin-photo-caption">
                <Editable as="h2" id="origin-title" k="about.origin.title" value={content.title} />
                <Editable as="p" k="about.origin.text" value={content.text} />
              </div>
            </div>
          </section>
        ),
        positioning: (content) => <Positioning content={content} />,
        vision: (content) => (
          <section className="section vision" aria-labelledby="vision-title">
            <div className="container">
              <Editable
                as="h2"
                className="kicker"
                id="vision-title"
                k="about.vision.kicker"
                value={content.kicker}
                before={<span className="kicker-line" aria-hidden="true" />}
              />
              <ScrollWords
                className="manifesto-text"
                accents={content.text_accents}
                text={content.text}
                editKey="about.vision.text"
                accentsKey="about.vision.text_accents"
              />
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
                edit={headingKeys("about.mission")}
              />
              <Stagger className="mission-grid" stagger={0.08}>
                {collections.mission_items.map((item, i) => (
                  <StaggerItem key={item.id} className="mission-card" editItem={`mission_items#${item.id}`}>
                    <span className="mission-card-index">{rank(i)}</span>
                    <Icon name={item.icon} className="icon-md" edit={`mission_items#${item.id}.icon`} />
                    <Editable as="h3" k={`mission_items#${item.id}.title`} value={item.title} />
                    <Editable as="p" k={`mission_items#${item.id}.text`} value={item.text} />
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
                edit={headingKeys("about.values")}
              />
              <Stagger as="ul" className="values">
                {collections.values.map((v, i) => (
                  <StaggerItem as="li" key={v.id} className="value-row" editItem={`values#${v.id}`}>
                    <span className="value-index">{rank(i)}</span>
                    <Editable as="h3" k={`values#${v.id}.title`} value={v.title} />
                    <Editable as="p" k={`values#${v.id}.text`} value={v.text} />
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </section>
        ),
        // Q3: after « Ce qui nous guide », before the call to action; absent while /board is empty.
        board: (content) => <Board content={content} members={relations.board} prefix="about.board" />,
        cta: (content) => <CtaBanner content={content} tagline={site.identity.tagline} edit={ctaKeys("about.cta")} />,
      }, page.draftOnly)}
    </>
  );
}
