import type { AchievementSummary } from "./achievements";
import type {
  Activity,
  BoardMember,
  Cohort,
  Faq,
  JoinProfile,
  MarqueeItem,
  MentorshipStep,
  MissionItem,
  Partner,
  Specialty,
  StoryStep,
  Testimonial,
  ValueItem,
} from "./collections";
import type { EventSummary } from "./events";
import type { GallerySummary } from "./galleries";
import type { Media } from "./media";

/**
 * `GET /pages/{page}` (ARCHITECTURE §6.3): SEO, visible sections in their order, embedded
 * collections and relations. Section contents follow the registry field by field (annexe A);
 * the API fills every missing field with the registry default, so all fields are present.
 * `{ label, href }` pairs are flattened (`button_label`, `button_href`), as in the registry.
 */

/** `{ label, href }` item of a `buttons` list. */
export type LinkField = { label: string; href: string };

/** The registry `heading` group: kicker + title + title_accents + lead. */
export type HeadingFields = {
  kicker: string;
  title: string;
  /** Words of `title` shown in the accent colour. */
  title_accents: string[];
  lead: string;
};

type HeadingNoLead = Pick<HeadingFields, "kicker" | "title" | "title_accents">;
type HeadingNoAccents = Pick<HeadingFields, "kicker" | "title" | "lead">;

/** `PageHero` of the inner pages (A.2 n° 1). */
export type PageHeroContent = HeadingFields & {
  image: Media | null;
  /** At most two: the first is the primary button, the second the ghost one. */
  buttons: LinkField[];
};

/** `CtaBanner` (A.1 n° 12). Its rotating ring repeats `identity.tagline`. */
export type CtaContent = {
  title: string;
  text: string;
  button_label: string;
  button_href: string;
  image: Media;
};

/** Visibility only: the items come from a collection. */
export type EmptyContent = Record<string, never>;

/** Sections that can move between pages (Bureau, Partenaires, Témoignages). */
export type BoardContent = HeadingFields & { linkedin_label: string };
export type PartnersContent = HeadingFields & { link_label: string };
export type TestimonialsContent = HeadingFields;

export type PageSeo = {
  meta_title: string | null;
  meta_description: string | null;
  og_image: Media | null;
};

export type PageSections = {
  home: {
    hero: {
      title: string;
      title_accents: string[];
      image: Media;
      buttons: LinkField[];
    };
    marquee: EmptyContent;
    manifesto: {
      kicker: string;
      text: string;
      text_accents: string[];
      foot_text: string;
      button_label: string;
      button_href: string;
    };
    mosaic: {
      /** Exactly three. */
      items: { image: Media; tag: string }[];
      /** Accessible name of the section. */
      label: string;
    };
    specialties: HeadingFields;
    activities: HeadingFields & {
      /** Ids of the featured activities (reference, at most 4), in display order. */
      featured: number[];
    };
    mentorship: HeadingNoAccents & { top_label: string; bottom_label: string };
    highlights: HeadingNoLead & {
      events_button_label: string;
      achievements_button_label: string;
    };
    testimonials: TestimonialsContent;
    partners: PartnersContent;
    board: BoardContent;
    cta: CtaContent;
  };
  about: {
    hero: PageHeroContent;
    story: HeadingNoLead;
    origin: { image: Media; title: string; text: string };
    positioning: HeadingFields & {
      left_tag: string;
      left_title: string;
      left_text: string;
      right_tag: string;
      right_title: string;
      right_text: string;
    };
    vision: { kicker: string; text: string; text_accents: string[] };
    mission: HeadingNoAccents;
    values: HeadingNoLead;
    board: BoardContent;
    cta: CtaContent;
  };
  community: {
    hero: PageHeroContent;
    constellation: HeadingFields & { idle_title: string; idle_text: string };
    marquee: EmptyContent;
    specialties: { kicker_prefix: string; focus_title: string };
    board: BoardContent;
    cta: CtaContent;
  };
  activities: {
    hero: PageHeroContent;
    list: HeadingNoLead;
    agenda: HeadingNoAccents & {
      card_title: string;
      card_text: string;
      button_label: string;
      button_href: string;
    };
    partners: PartnersContent;
    cta: CtaContent;
  };
  events: {
    hero: PageHeroContent;
    upcoming: HeadingNoLead & {
      register_label: string;
      details_label: string;
      empty_title: string;
      empty_text: string;
      empty_button_label: string;
      empty_button_href: string;
    };
    past: HeadingFields & {
      empty_title: string;
      empty_text: string;
      foot_text: string;
      foot_link_label: string;
      foot_link_href: string;
      /** Punctuation after the link (« . »). */
      foot_suffix: string;
    };
    galleries: HeadingFields & { button_label: string; button_href: string };
    cta: CtaContent;
  };
  event_detail: {
    labels: {
      kicker_upcoming: string;
      kicker_past: string;
      register_label: string;
      meta_date: string;
      meta_place: string;
      meta_format: string;
      back_label: string;
      others_kicker: string;
      others_title: string;
      cancelled_notice: string;
      galleries_title: string;
      format_in_person: string;
      format_online: string;
      format_hybrid: string;
      tickets_title: string;
      tickets_note: string;
      eligibility_everyone: string;
      eligibility_alumni: string;
      eligibility_members: string;
      /** `{date}`: last day of sale. */
      sales_until: string;
      /** `{date}`: first day of sale (C57). */
      sales_from: string;
    };
    /** Registration form (§13 step 9, contract backend F9 §5). */
    registration: {
      title: string;
      /** `{minutes}`: how long a paid place stays held. */
      intro: string;
      first_name: string;
      last_name: string;
      email: string;
      phone: string;
      photo: string;
      photo_help: string;
      alumni_label: string;
      specialty_label: string;
      cohort_label: string;
      ticket_label: string;
      payment_label: string;
      /** `{terms}` and `{privacy}`: links to the ticketing terms and the privacy policy. */
      consent_label: string;
      submit_label: string;
      submit_free_label: string;
      sold_out_text: string;
      closed_text: string;
      free_success_title: string;
      free_success_text: string;
      loading_text: string;
      unavailable_text: string;
      reload_label: string;
      /** `{date}`: opening of the registrations. */
      not_open_text: string;
      no_ticket_text: string;
      ticket_sold_out: string;
      specialty_placeholder: string;
      cohort_placeholder: string;
      photo_choose: string;
      photo_change: string;
      photo_too_big: string;
      photo_wrong_type: string;
      required_error: string;
      email_error: string;
      choice_error: string;
      consent_error: string;
      total_label: string;
      submitting_label: string;
      redirecting_label: string;
      ticket_button: string;
    };
  };
  achievements: {
    hero: PageHeroContent;
    list: HeadingNoLead & {
      filter_all_label: string;
      filter_group_label: string;
      next_title: string;
      next_text: string;
      next_link_label: string;
      next_link_href: string;
    };
    cta: CtaContent;
  };
  achievement_detail: {
    labels: {
      kicker_prefix: string;
      meta_category: string;
      meta_period: string;
      meta_owner_label: string;
      meta_owner_value: string;
      back_label: string;
      others_kicker: string;
      others_title: string;
    };
  };
  join: {
    hero: PageHeroContent;
    form: HeadingNoLead & {
      step1_label: string;
      step2_label: string;
      /** Today's single « Nom complet » field, until the form is split in F6 (§13 step 8). */
      name_label: string;
      first_name_label: string;
      last_name_label: string;
      email_label: string;
      phone_label: string;
      specialty_label: string;
      specialty_none_label: string;
      cohort_label: string;
      message_label: string;
      consent_label: string;
      submit_label: string;
      note: string;
      error_text: string;
      success_title: string;
      /** `{email}` and `{phone}` become links to the contact settings (until F6). */
      success_text: string;
      success_again_label: string;
      /** Pre-filled message of the mail app (until F6): `{profile}`, `{name}`, `{email}`… */
      mail_subject: string;
      mail_body: string;
    };
    contact: Pick<HeadingFields, "kicker" | "title"> & {
      call_label: string;
      write_label: string;
      find_label: string;
    };
    faq: HeadingNoAccents;
  };
  galleries: {
    hero: PageHeroContent;
    list: {
      empty_title: string;
      empty_text: string;
      /** `{n}` is replaced by the number of photos. */
      items_count_label: string;
      items_count_one: string;
      event_link_label: string;
    };
    detail: { back_label: string };
  };
  not_found: {
    hero: PageHeroContent;
  };
  /** `/cotisation` (§13 step 11): the member finds their dues, then pays the rest online (C74). */
  dues: {
    hero: PageHeroContent;
    lookup: {
      title: string;
      intro: string;
      member_code_label: string;
      member_code_help: string;
      phone_label: string;
      submit_label: string;
      not_found_text: string;
      member_code_error: string;
      phone_error: string;
      searching_label: string;
      change_label: string;
    };
    dues: {
      title: string;
      empty_text: string;
      amount_due_label: string;
      amount_paid_label: string;
      remaining_label: string;
      amount_to_pay_label: string;
      payment_label: string;
      /** `{privacy}`: link to the privacy page when it exists. */
      consent_label: string;
      submit_label: string;
      /** `{first_name}`: first name of the member found. */
      greeting: string;
      /** `{date}`: due date of the campaign. */
      due_date_text: string;
      choose_label: string;
      status_unpaid: string;
      status_partial: string;
      offline_text: string;
      amount_note: string;
      method_error: string;
      consent_error: string;
      submitting_label: string;
      redirecting_label: string;
    };
  };
  /** `/cotisation/verifier` (§13 step 11): « Vérifier un paiement » by its reference. */
  dues_verify: {
    hero: PageHeroContent;
    form: {
      reference_label: string;
      phone_label: string;
      phone_help: string;
      submit_label: string;
      not_found_text: string;
      reference_error: string;
      searching_label: string;
    };
    result: {
      status_pending: string;
      status_success: string;
      status_failed: string;
      status_cancelled: string;
      history_title: string;
      amount_label: string;
      date_label: string;
      method_label: string;
      label_label: string;
      reference_label: string;
      single_title: string;
      channel_cash: string;
      channel_bank_transfer: string;
      channel_other: string;
      not_paid_date: string;
    };
  };
  /** `/paiement/retour` (§13 step 10): one text per state of the payment. */
  payment_return: {
    states: {
      pending_title: string;
      pending_text: string;
      success_title: string;
      success_text: string;
      ticket_button: string;
      receipt_button: string;
      failed_title: string;
      failed_text: string;
      retry_label: string;
      expired_title: string;
      expired_text: string;
      back_label: string;
      kicker: string;
      ussd_title: string;
      /** `{method}`: « MTN MoMo » or « Moov Money ». */
      ussd_text: string;
      ussd_steps: string;
      slow_text: string;
      check_label: string;
      checking_label: string;
      method_label: string;
      retrying_label: string;
      reference_label: string;
      amount_label: string;
      object_label: string;
      not_found_title: string;
      not_found_text: string;
      /** Success of a membership due (C83): no ticket, no QR code. */
      success_dues_text: string;
    };
  };
};

export type PageKey = keyof PageSections;

export type SectionKey<K extends PageKey> = keyof PageSections[K] & string;

/**
 * One entry of `sections[]`: `{ id, key, content }`, rendered in this order. `id` is the
 * `page_sections` row, `null` while the section only has its registry defaults.
 */
export type PageSection<K extends PageKey> = {
  [S in SectionKey<K>]: { id: number | null; key: S; content: PageSections[K][S] };
}[SectionKey<K>];

export type PageCollections = {
  home: {
    marquee_items: MarqueeItem[];
    specialties: Specialty[];
    activities: Activity[];
    mentorship_steps: MentorshipStep[];
    testimonials: Testimonial[];
    partners: Partner[];
  };
  about: { story_steps: StoryStep[]; mission_items: MissionItem[]; values: ValueItem[] };
  community: { specialties: Specialty[] };
  activities: { activities: Activity[]; partners?: Partner[] };
  events: Record<string, never>;
  event_detail: { faqs: Faq[]; specialties: Specialty[]; cohorts: Cohort[] };
  achievements: Record<string, never>;
  achievement_detail: Record<string, never>;
  join: { join_profiles: JoinProfile[]; faqs: Faq[]; specialties: Specialty[]; cohorts: Cohort[] };
  galleries: Record<string, never>;
  not_found: Record<string, never>;
  payment_return: Record<string, never>;
  dues: { faqs: Faq[] };
  dues_verify: Record<string, never>;
};

type NoRelations = Record<string, never>;

export type PageRelations = {
  home: {
    highlight_event: EventSummary | null;
    highlight_achievement: AchievementSummary | null;
    board?: BoardMember[];
  };
  about: { board?: BoardMember[] };
  community: { board?: BoardMember[] };
  activities: NoRelations;
  events: { latest_galleries?: GallerySummary[] };
  event_detail: NoRelations;
  achievements: NoRelations;
  achievement_detail: NoRelations;
  join: NoRelations;
  galleries: NoRelations;
  not_found: NoRelations;
  payment_return: NoRelations;
  dues: NoRelations;
  dues_verify: NoRelations;
};

export type PageData<K extends PageKey> = {
  key: K;
  /**
   * Preview only (`meta.preview.draft_only`): sections and items hidden online but shown in the
   * open changeset (`home.board`, `faqs#12`), marked « Brouillon » (§8.6).
   */
  draftOnly?: string[];
  seo: PageSeo;
  sections: PageSection<K>[];
  collections: PageCollections[K];
  relations: PageRelations[K];
};
