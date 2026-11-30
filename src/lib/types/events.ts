import type { components } from "@/lib/api/schema";

type Schemas = components["schemas"];

/** `GET /events` and `GET /events/{slug}` (ARCHITECTURE §6.3), from the OpenAPI schema. Dates are ISO 8601 in UTC. */
export type Category = { name: string; slug: string };

/** SEO of an event or an achievement. */
export type ContentSeo = Schemas["EventDetailResource"]["seo"];

/** Summary of an event; `temporal` is computed by the server (Q12), `date_tbc` shows « Date à préciser ». */
export type EventSummary = Schemas["EventResource"];

export type EventDetail = Schemas["EventDetailResource"];

export type TicketType = EventDetail["ticket_types"][number];
