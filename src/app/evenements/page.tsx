import Link from "next/link";
import { Countdown } from "@/components/events/Countdown";
import { countdownLabels, EventCard, eventPlace, eventWhen } from "@/components/events/EventCard";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getEvents, getPage, getSite } from "@/lib/content-source";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";
import type { EventSummary, LayoutUi, PageSections } from "@/lib/types";

/** Re-rendered hourly so events move from "À venir" to "Passés" on their own. */
export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata((await getPage("events")).seo, "/evenements");
}

/** Registration link of an event open to external sign-up (internal sign-up comes with F9). */
const registrationUrl = (event: EventSummary) =>
  event.registration.mode === "external" ? event.registration.external_url : null;

function FeaturedEvent({
  event,
  content,
  ui,
}: {
  event: EventSummary;
  content: PageSections["events"]["upcoming"];
  ui: LayoutUi;
}) {
  const when = eventWhen(event, ui.date_tbc);
  const place = eventPlace(event);
  const register = registrationUrl(event);

  return (
    <Reveal className="featured-event">
      {event.cover ? (
        <Photo media={event.cover} className="featured-event-media" sizes="(min-width: 960px) 50vw, 100vw" />
      ) : null}
      <div className="featured-event-body">
        {event.category ? <span className="tag tag-light">{event.category.name}</span> : null}
        <h3>{event.title}</h3>
        <p className="featured-event-meta">
          <Icon name="calendar" className="icon-sm" />
          {when.date}
          {when.time ? ` · ${when.time}` : ""}
          {place ? (
            <>
              <Icon name="pin" className="icon-sm" />
              {place}
            </>
          ) : null}
        </p>
        <p>{event.excerpt}</p>
        {event.starts_at ? <Countdown startsAt={event.starts_at} labels={countdownLabels(ui)} /> : null}
        <div className="hero-actions">
          {register ? <ButtonLink href={register}>{content.register_label}</ButtonLink> : null}
          <ButtonLink href={`/evenements/${event.slug}`} variant="ghost" arrow={false}>
            {content.details_label}
          </ButtonLink>
        </div>
      </div>
    </Reveal>
  );
}

export default async function EventsPage() {
  const [site, page, upcoming, past] = await Promise.all([
    getSite(),
    getPage("events"),
    getEvents({ scope: "upcoming" }),
    getEvents({ scope: "past" }),
  ]);
  const { ui } = site.layout;
  const [featured, ...nextOnes] = upcoming;

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={ui.scroll_cue} />,
        upcoming: (content) => (
          <section className="section" id="a-venir" aria-labelledby="upcoming-title">
            <div className="container">
              <SectionHeading
                id="upcoming-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
              />

              {featured ? (
                <FeaturedEvent event={featured} content={content} ui={ui} />
              ) : (
                <EmptyState title={content.empty_title} text={content.empty_text}>
                  <ButtonLink href={content.empty_button.href} variant="blue">
                    {content.empty_button.label}
                  </ButtonLink>
                </EmptyState>
              )}

              {nextOnes.length ? (
                <Stagger className="events-grid events-grid-spaced">
                  {nextOnes.map((e) => (
                    <StaggerItem key={e.slug}>
                      <EventCard event={e} labels={ui} />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : null}
            </div>
          </section>
        ),
        past: (content) => (
          <section className="section section-fog" id="passes" aria-labelledby="past-title">
            <div className="container">
              <SectionHeading
                id="past-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
                lead={content.lead}
              />
              {past.length ? (
                <Stagger className="events-grid">
                  {past.map((e) => (
                    <StaggerItem key={e.slug}>
                      <EventCard event={e} labels={ui} />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : (
                <EmptyState title={content.empty_title} text={content.empty_text} />
              )}
              <Reveal className="section-foot" delay={0.1}>
                <p>
                  {content.foot_text}{" "}
                  <Link href={content.foot_link.href}>{content.foot_link.label}</Link>.
                </p>
              </Reveal>
            </div>
          </section>
        ),
        cta: (content) => <CtaBanner content={content} tagline={site.identity.tagline} />,
      })}
    </>
  );
}
