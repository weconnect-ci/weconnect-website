import { ActionCard } from "@/components/actions/ActionCard";
import { EventCard } from "@/components/events/EventCard";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { headingKeys } from "@/lib/edit/keys";
import type { AchievementSummary, EventSummary, LayoutUi, PageSections } from "@/lib/types";

/** "À la une": the highlighted event and achievement (`relations` of the home page). */
export function Highlights({
  content,
  event,
  achievement,
  ui,
}: {
  content: PageSections["home"]["highlights"];
  event: EventSummary | null;
  achievement: AchievementSummary | null;
  ui: LayoutUi;
}) {
  if (!event && !achievement) return null;

  return (
    <section className="section section-fog" aria-labelledby="highlights-title">
      <div className="container">
        <div className="section-head-row">
          <SectionHeading
            id="highlights-title"
            kicker={content.kicker}
            title={content.title}
            accents={content.title_accents}
            edit={headingKeys("home.highlights")}
          />
          <Reveal className="section-head-actions" delay={0.2}>
            <ButtonLink
              href="/evenements"
              variant="outline"
              arrow={false}
              magnetic={false}
              edit={{ label: "home.highlights.events_button_label" }}
            >
              {content.events_button_label}
            </ButtonLink>
            <ButtonLink
              href="/actions"
              variant="outline"
              arrow={false}
              magnetic={false}
              edit={{ label: "home.highlights.achievements_button_label" }}
            >
              {content.achievements_button_label}
            </ButtonLink>
          </Reveal>
        </div>
        <Stagger className="highlights-grid">
          {event ? (
            <StaggerItem>
              <EventCard event={event} labels={ui} />
            </StaggerItem>
          ) : null}
          {achievement ? (
            <StaggerItem>
              <ActionCard achievement={achievement} ctaLabel={ui.achievement_card_cta} />
            </StaggerItem>
          ) : null}
        </Stagger>
      </div>
    </section>
  );
}
