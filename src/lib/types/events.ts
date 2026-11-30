import type { GalleryDetail } from "./galleries";
import type { Media } from "./media";

/** `GET /events` and `GET /events/{slug}` (ARCHITECTURE §6.3). Dates are ISO 8601 in UTC. */
export type Category = { name: string; slug: string };

export type ContentSeo = {
  meta_title: string | null;
  meta_description: string | null;
  og_image: Media | null;
};

export type EventSummary = {
  slug: string;
  title: string;
  category: Category | null;
  excerpt: string;
  starts_at: string | null;
  ends_at: string | null;
  /** Shows « Date à préciser » and keeps an undated event in « À venir » (Q12). */
  date_tbc: boolean;
  /** Computed by the server. */
  temporal: "upcoming" | "past";
  format: "in_person" | "online" | "hybrid" | null;
  venue_name: string | null;
  city: string | null;
  cover: Media | null;
  is_featured: boolean;
  status: "scheduled" | "cancelled";
  registration: {
    mode: "none" | "internal" | "external";
    external_url: string | null;
    opens_at: string | null;
    closes_at: string | null;
  };
  /** Lowest price in FCFA, `null` when there is no ticket. */
  price_from: number | null;
};

export type TicketType = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  eligibility: "everyone" | "alumni" | "members";
  sales_start_at: string | null;
  sales_end_at: string | null;
};

export type EventDetail = EventSummary & {
  /** Sanitised HTML (§11.4). */
  body_html: string;
  venue_address: string | null;
  map_url: string | null;
  ticket_types: TicketType[];
  /** Published galleries linked to the event, with their photos. */
  galleries: GalleryDetail[];
  seo: ContentSeo;
};
