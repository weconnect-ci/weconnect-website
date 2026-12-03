import Link from "next/link";
import { Editable } from "@/components/edit/Editable";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { priceFromLabel } from "@/components/events/TicketList";
import { dateParts, formatDate, formatTimeRange } from "@/lib/format";
import type { EventSummary, LayoutUi } from "@/lib/types";

export type EventCardLabels = Pick<
  LayoutUi,
  "date_tbc" | "badge_upcoming" | "event_card_upcoming_cta" | "event_card_past_cta" | "price_free" | "price_from"
>;

/** « 14 mars 2027 » or « Date à préciser », then the time if there is one. */
export function eventWhen(event: EventSummary, dateTbc: string) {
  const date = event.starts_at ? formatDate(event.starts_at) : dateTbc;
  const time = event.starts_at ? formatTimeRange(event.starts_at, event.ends_at) : null;
  return { date, time };
}

/** Labels of `Countdown`, from `layout.ui`. */
export const countdownLabels = (ui: LayoutUi) => ({
  label: ui.countdown_label,
  days: ui.countdown_days,
  hours: ui.countdown_hours,
  minutes: ui.countdown_minutes,
  seconds: ui.countdown_seconds,
});

/** Venue and city, as one line. */
export const eventPlace = (event: EventSummary) => [event.venue_name, event.city].filter(Boolean).join(", ");

export function EventCard({ event, labels }: { event: EventSummary; labels: EventCardLabels }) {
  const parts = event.starts_at ? dateParts(event.starts_at) : null;
  const upcoming = event.temporal === "upcoming";
  const when = eventWhen(event, labels.date_tbc);
  const place = eventPlace(event);
  // « À partir de … » (contract backend F7 §8), for an upcoming event with a tariff on sale.
  const price = upcoming ? priceFromLabel(event.price_from, labels) : null;

  return (
    <Link href={`/evenements/${event.slug}`} className="event-card">
      <div className="event-card-media">
        {event.cover ? (
          <Photo media={event.cover} sizes="(min-width: 960px) 33vw, 100vw" parallax={0} decorative />
        ) : null}
        <span className={`event-date${parts ? "" : " is-unknown"}`}>
          {parts ? (
            <>
              <strong>{parts.day}</strong>
              <span>{parts.month}</span>
            </>
          ) : (
            <Editable as="span" k="layout.ui.date_tbc" value={labels.date_tbc} />
          )}
        </span>
        {upcoming ? <Editable className="event-status" k="layout.ui.badge_upcoming" value={labels.badge_upcoming} /> : null}
      </div>
      <div className="event-card-body">
        {event.category ? <span className="tag">{event.category.name}</span> : null}
        <h3>{event.title}</h3>
        <ul className="event-meta">
          <li>
            <Icon name="calendar" className="icon-sm" />
            {when.date}
            {when.time ? ` · ${when.time}` : ""}
          </li>
          {place ? (
            <li>
              <Icon name="pin" className="icon-sm" />
              {place}
            </li>
          ) : null}
          {price ? (
            <li className="event-meta-price">
              <Icon name="ticket" className="icon-sm" />
              {price}
            </li>
          ) : null}
        </ul>
        <p>{event.excerpt}</p>
        <Editable
          className="text-link"
          k={upcoming ? "layout.ui.event_card_upcoming_cta" : "layout.ui.event_card_past_cta"}
          value={upcoming ? labels.event_card_upcoming_cta : labels.event_card_past_cta}
          after={<Icon name="arrowUpRight" className="text-link-icon" strokeWidth={2.2} />}
        />
      </div>
    </Link>
  );
}
