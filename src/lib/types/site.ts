import type { Media } from "./media";

/**
 * `GET /site` (ARCHITECTURE §6.3): front settings and the `layout.*` sections of annexe A.0.
 * The OpenAPI schema describes these objects as free maps: their fields come from the registry
 * (`settings` groups and `layout` sections), mirrored here with the API names.
 */
export type IdentitySettings = {
  site_name: string;
  tagline: string;
  description: string;
  /** Uploaded logo for light backgrounds (ADR-22); the SVG of the code is used when `null`. */
  logo: Media | null;
  /** Uploaded logo for dark backgrounds (ADR-22). */
  logo_on_dark: Media | null;
  favicon: Media | null;
  default_og_image: Media | null;
};

export type ContactSettings = {
  email: string | null;
  phone_e164: string | null;
  phone_display: string | null;
  city: string | null;
  address: string | null;
  whatsapp: string | null;
  /** Organization JSON-LD (`PostalAddress`, `areaServed`). */
  address_locality: string | null;
  address_country: string | null;
  area_served: string | null;
};

export type SocialSettings = {
  facebook: string | null;
  linkedin: string | null;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
  x: string | null;
};

export type SeoSettings = {
  default_title: string;
  /** Contains `%s`. */
  title_template: string;
  keywords: string[];
  og_title: string;
  og_description: string;
  twitter_description: string;
  google_site_verification: string | null;
  analytics_id: string | null;
  /** Organization JSON-LD. */
  organization_alternate_names: string[];
  organization_knows_about: string[];
};

export type LegalSettings = {
  privacy_page_slug: string | null;
  privacy_version: string | null;
  ticketing_terms_page_slug: string | null;
};

export type LayoutHeader = {
  label_about: string;
  label_community: string;
  label_activities: string;
  label_events: string;
  label_achievements: string;
  label_join: string;
  /** Also the first link of the footer « Explorer » column. */
  home_label: string;
  cta_label: string;
  menu_open_label: string;
  menu_close_label: string;
  /** Accessible name of the logo link. */
  brand_label: string;
  /** Accessible name of the desktop navigation. */
  nav_label: string;
  /** Accessible name of the mobile navigation. */
  mobile_nav_label: string;
};

export type LayoutFooter = {
  intro: string;
  explore_title: string;
  contact_title: string;
  members_title: string;
  dues_link_label: string;
  verify_link_label: string;
  galleries_link_label: string;
  /** `{year}` is replaced by the current year. */
  copyright: string;
  show_tagline: boolean;
};

export type LayoutUi = {
  skip_link: string;
  scroll_cue: string;
  hscroll_hint: string;
  date_tbc: string;
  badge_upcoming: string;
  event_card_upcoming_cta: string;
  event_card_past_cta: string;
  achievement_card_cta: string;
  specialty_link: string;
  activity_link: string;
  gallery_kicker: string;
  countdown_label: string;
  countdown_days: string;
  countdown_hours: string;
  countdown_minutes: string;
  countdown_seconds: string;
  cancelled_badge: string;
  /** `{n}` is replaced by the number of places left. */
  places_left: string;
  places_left_one: string;
  privacy_link_label: string;
  ticketing_terms_link_label: string;
  /** « Gratuit », a free tariff. */
  price_free: string;
  /** `{price}`: the lowest price, « À partir de 2 000 F CFA ». */
  price_from: string;
  /** Lightbox buttons (screen readers). */
  lightbox_close: string;
  lightbox_previous: string;
  lightbox_next: string;
};

/**
 * Amounts of an online payment (C97, contract backend F15 §4): « Frais de transaction » and
 * « Total » of the payment step, « + frais de transaction » after a paid price. The amounts
 * themselves always come from the API (`transaction_fee`, `total`): the site has no formula.
 */
export type LayoutPayments = {
  fee_label: string;
  fee_hint: string;
  total_label: string;
};

/** `payer_fees` of `GET /site`: whether the payer pays the transaction fees (C97). */
export type PayerFeesSettings = { enabled: boolean };

/** Messages of the public forms, one per error `code` (§21, point 11). */
export type LayoutErrors = Record<
  | "validation_failed"
  | "too_many_requests"
  | "payment_provider_unavailable"
  | "payments_disabled"
  | "registration_closed"
  | "sold_out"
  | "ticket_unavailable"
  | "already_registered"
  | "ineligible"
  | "retry_not_allowed"
  | "due_not_payable"
  | "amount_above_limit"
  | "network_error",
  string
>;

export type FooterPage = { slug: string; title: string };

export type SiteData = {
  identity: IdentitySettings;
  contact: ContactSettings;
  social: SocialSettings;
  seo: SeoSettings;
  legal: LegalSettings;
  payer_fees: PayerFeesSettings;
  layout: {
    header: LayoutHeader;
    footer: LayoutFooter;
    ui: LayoutUi;
    payments: LayoutPayments;
    errors: LayoutErrors;
  };
  /** Free pages flagged `show_in_footer`. */
  footer_pages: FooterPage[];
};

/** Logos of `identity`, handed to every place that shows the logo. */
export type SiteLogos = Pick<IdentitySettings, "logo" | "logo_on_dark">;
