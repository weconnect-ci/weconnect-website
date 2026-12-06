import { Editable, EditableTemplate } from "@/components/edit/Editable";
import { Icon } from "@/components/ui/Icon";
import { fillTemplate, formatDate, formatFcfa } from "@/lib/format";
import { showsFeeHint } from "@/lib/payments";
import type { LayoutPayments, LayoutUi, PageSections, PayerFeesSettings, TicketType } from "@/lib/types";

type PriceLabels = Pick<LayoutUi, "price_free" | "price_from">;
type TicketLabels = PageSections["event_detail"]["labels"];

/** « Gratuit » or « 5 000 F CFA ». */
export const ticketPrice = (price: number, ui: PriceLabels) => (price === 0 ? ui.price_free : formatFcfa(price));

/**
 * « À partir de 2 000 F CFA » for the lists (`price_from`), « Gratuit » when the cheapest tariff is
 * free, nothing without a tariff on sale (`null`).
 */
export const priceFromLabel = (priceFrom: number | null | undefined, ui: PriceLabels) =>
  priceFrom === null || priceFrom === undefined
    ? null
    : priceFrom === 0
      ? ui.price_free
      : fillTemplate(ui.price_from, { price: formatFcfa(priceFrom) });

/** Who may take a tariff (registry `event_detail.labels.eligibility_*`). */
export const eligibilityLabel = (value: TicketType["eligibility"], labels: TicketLabels) =>
  ({ everyone: labels.eligibility_everyone, alumni: labels.eligibility_alumni, members: labels.eligibility_members })[
    value
  ];

/**
 * Tariffs of an event (`ticket_types`, contract backend F7 §8 and F9 C57), in the order chosen by
 * the treasurer: name, price (« Gratuit » at 0), description, who may take it, start or end of
 * sale. Shown in the aside of the event page; never for a cancelled event (the API sends `[]`).
 * A paid price is followed by « + frais de transaction » when the payer pays the fees (C97).
 */
export function TicketList({
  tickets,
  labels,
  ui,
  payerFees,
  payments,
}: {
  tickets: TicketType[];
  labels: TicketLabels;
  ui: PriceLabels;
  payerFees: PayerFeesSettings;
  payments: Pick<LayoutPayments, "fee_hint">;
}) {
  if (!tickets.length) return null;

  return (
    <section className="event-tickets" aria-labelledby="tickets-title">
      <h2 id="tickets-title" className="event-tickets-title">
        <Icon name="ticket" className="icon-sm" />
        <Editable k="event_detail.labels.tickets_title" value={labels.tickets_title} />
      </h2>
      <ul className="event-tickets-list">
        {tickets.map((ticket) => (
          <li key={ticket.id} className={`event-ticket${ticket.on_sale ? "" : " is-later"}`}>
            <div className="event-ticket-head">
              <h3>{ticket.name}</h3>
              <span className="event-ticket-price">
                <strong className={ticket.price === 0 ? "is-free" : undefined}>{ticketPrice(ticket.price, ui)}</strong>
                {showsFeeHint(payerFees, ticket) ? (
                  <Editable as="small" className="event-ticket-fee" k="layout.payments.fee_hint" value={payments.fee_hint} />
                ) : null}
              </span>
            </div>
            {ticket.description ? <p>{ticket.description}</p> : null}
            <p className={`event-ticket-who is-${ticket.eligibility}`}>
              <Icon name={ticket.eligibility === "everyone" ? "users" : "graduate"} className="icon-sm" />
              {eligibilityLabel(ticket.eligibility, labels)}
            </p>
            {!ticket.on_sale && ticket.sales_start_at ? (
              <p className="event-ticket-until is-later">
                <Icon name="clock" className="icon-sm" />
                <EditableTemplate k="event_detail.labels.sales_from" value={labels.sales_from} values={{ date: formatDate(ticket.sales_start_at) }} />
              </p>
            ) : ticket.sales_end_at ? (
              <p className="event-ticket-until">
                <Icon name="clock" className="icon-sm" />
                {fillTemplate(labels.sales_until, { date: formatDate(ticket.sales_end_at) })}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <Editable as="p" className="event-tickets-note" k="event_detail.labels.tickets_note" value={labels.tickets_note} />
    </section>
  );
}
