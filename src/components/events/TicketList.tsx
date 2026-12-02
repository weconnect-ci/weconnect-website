import { Icon } from "@/components/ui/Icon";
import { fillTemplate, formatDate, formatFcfa } from "@/lib/format";
import { registryGaps } from "@/lib/registry-gaps";
import type { TicketType } from "@/lib/types";

/** « Gratuit » or « 5 000 F CFA ». */
export const ticketPrice = (price: number) => (price === 0 ? registryGaps["layout.ui.price_free"] : formatFcfa(price));

/**
 * « À partir de 2 000 F CFA » for the lists (`price_from`), « Gratuit » when the cheapest tariff is
 * free, nothing without a tariff on sale (`null`).
 */
export const priceFromLabel = (priceFrom: number | null | undefined) =>
  priceFrom === null || priceFrom === undefined
    ? null
    : priceFrom === 0
      ? registryGaps["layout.ui.price_free"]
      : fillTemplate(registryGaps["layout.ui.price_from"], { price: formatFcfa(priceFrom) });

const eligibility: Record<TicketType["eligibility"], string> = {
  everyone: registryGaps["event_detail.labels.eligibility_everyone"],
  alumni: registryGaps["event_detail.labels.eligibility_alumni"],
  members: registryGaps["event_detail.labels.eligibility_members"],
};

/**
 * Tariffs on sale of an event (`ticket_types`, contract backend F7 §8), in the order chosen by the
 * treasurer: name, price (« Gratuit » at 0), description, who may take it, end of sale.
 * Shown in the aside of the event page; never for a cancelled event (the API sends `[]`).
 */
export function TicketList({ tickets }: { tickets: TicketType[] }) {
  if (!tickets.length) return null;

  return (
    <section className="event-tickets" aria-labelledby="tickets-title">
      <h2 id="tickets-title" className="event-tickets-title">
        <Icon name="ticket" className="icon-sm" />
        {registryGaps["event_detail.labels.tickets_title"]}
      </h2>
      <ul className="event-tickets-list">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="event-ticket">
            <div className="event-ticket-head">
              <h3>{ticket.name}</h3>
              <strong className={ticket.price === 0 ? "is-free" : undefined}>{ticketPrice(ticket.price)}</strong>
            </div>
            {ticket.description ? <p>{ticket.description}</p> : null}
            <p className={`event-ticket-who is-${ticket.eligibility}`}>
              <Icon name={ticket.eligibility === "everyone" ? "users" : "graduate"} className="icon-sm" />
              {eligibility[ticket.eligibility]}
            </p>
            {ticket.sales_end_at ? (
              <p className="event-ticket-until">
                <Icon name="clock" className="icon-sm" />
                {fillTemplate(registryGaps["event_detail.labels.sales_until"], { date: formatDate(ticket.sales_end_at) })}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="event-tickets-note">{registryGaps["event_detail.labels.tickets_note"]}</p>
    </section>
  );
}
