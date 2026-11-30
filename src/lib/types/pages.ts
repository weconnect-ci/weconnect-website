import type { AchievementSummary } from "./achievements";
import type {
  Activity,
  Faq,
  JoinProfile,
  MarqueeItem,
  MentorshipStep,
  MissionItem,
  Specialty,
  StoryStep,
  ValueItem,
} from "./collections";
import type { EventSummary } from "./events";
import type { Media } from "./media";

/**
 * `GET /pages/{page}` (ARCHITECTURE §6.3): SEO, visible sections in their order, embedded
 * collections and relations. Section contents follow annexe A field by field; the API fills
 * every missing field with the registry default, so all fields are present.
 */

/** `link` field or `{ label, href }` button. */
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
      button: LinkField;
    };
    mosaic: {
      /** Exactly three. */
      items: { image: Media; tag: string }[];
      /** Registry gap: accessible name of the section. */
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
    cta: CtaContent;
  };
  community: {
    hero: PageHeroContent;
    constellation: HeadingFields & { idle_title: string; idle_text: string };
    marquee: EmptyContent;
    specialties: { kicker_prefix: string; focus_title: string };
    cta: CtaContent;
  };
  activities: {
    hero: PageHeroContent;
    list: HeadingNoLead;
    agenda: HeadingNoAccents & { card_title: string; card_text: string; button: LinkField };
    cta: CtaContent;
  };
  events: {
    hero: PageHeroContent;
    upcoming: HeadingNoLead & {
      register_label: string;
      details_label: string;
      empty_title: string;
      empty_text: string;
      empty_button: LinkField;
    };
    past: HeadingFields & {
      empty_title: string;
      empty_text: string;
      foot_text: string;
      foot_link: LinkField;
    };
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
    };
  };
  achievements: {
    hero: PageHeroContent;
    list: HeadingNoLead & {
      filter_all_label: string;
      filter_group_label: string;
      next_title: string;
      next_text: string;
      next_link: LinkField;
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
      /**
       * Registry gap, transitional: today's single « Nom complet » field. It disappears when the
       * form is split into first and last name (F6, §13 step 8).
       */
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
      /** Today `{email}` and `{phone}` become links to the contact settings (until F6). */
      success_text: string;
      success_again_label: string;
    };
    contact: Pick<HeadingFields, "kicker" | "title"> & {
      call_label: string;
      write_label: string;
      find_label: string;
    };
    faq: HeadingNoAccents;
  };
  not_found: {
    hero: PageHeroContent;
  };
};

export type PageKey = keyof PageSections;

export type SectionKey<K extends PageKey> = keyof PageSections[K] & string;

/** One entry of `sections[]`: `{ id, key, content }`, rendered in this order. */
export type PageSection<K extends PageKey> = {
  [S in SectionKey<K>]: { id: number; key: S; content: PageSections[K][S] };
}[SectionKey<K>];

export type PageCollections = {
  home: {
    marquee_items: MarqueeItem[];
    specialties: Specialty[];
    activities: Activity[];
    mentorship_steps: MentorshipStep[];
  };
  about: { story_steps: StoryStep[]; mission_items: MissionItem[]; values: ValueItem[] };
  community: { specialties: Specialty[] };
  activities: { activities: Activity[] };
  events: Record<string, never>;
  event_detail: Record<string, never>;
  achievements: Record<string, never>;
  achievement_detail: Record<string, never>;
  join: { join_profiles: JoinProfile[]; faqs: Faq[]; specialties: Specialty[] };
  not_found: Record<string, never>;
};

export type PageRelations = {
  home: {
    highlight_event: EventSummary | null;
    highlight_achievement: AchievementSummary | null;
  };
} & { [K in Exclude<PageKey, "home">]: Record<string, never> };

export type PageData<K extends PageKey> = {
  key: K;
  seo: PageSeo;
  sections: PageSection<K>[];
  collections: PageCollections[K];
  relations: PageRelations[K];
};
