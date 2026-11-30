// Fichier généré, ne pas modifier.
// Source : edit-registry.json et openapi.json exportés par le backend (php artisan contracts:export).
// Régénérer : npm run gen:contracts

export const REGISTRY_SCHEMA = 1;

/** Fingerprint of the registry, sent by the site in the `ready` message of edit mode (§6.7, §8.4). */
export const REGISTRY_HASH = "sha256:a466506c3418eb4e43e94428f18c64b68bdd632ec9f8e06264be5609baead51e";

export const ICON_NAMES = [
  "shield",
  "code",
  "data",
  "compass",
  "calendar",
  "mentor",
  "spark",
  "book",
  "bridge",
  "chat",
  "link",
  "users",
  "door",
  "graduate"
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export type PageKey =
  | "home";

export type CollectionName =
  | "activities"
  | "marquee_items"
  | "mentorship_steps"
  | "partners"
  | "specialties"
  | "testimonials";

/** Every editable zone (§8.1). An unknown key is a compile error. */
export type EditKey =
  | "home.__order"
  | "home.hero.title"
  | "home.hero.title_accents"
  | "home.hero.image"
  | "home.hero.buttons"
  | `home.hero.buttons.${number}`
  | `home.hero.buttons.${number}.label`
  | `home.hero.buttons.${number}.href`
  | "home.marquee.__visible"
  | "home.manifesto.__visible"
  | "home.manifesto.kicker"
  | "home.manifesto.text"
  | "home.manifesto.text_accents"
  | "home.manifesto.foot_text"
  | "home.manifesto.button_label"
  | "home.manifesto.button_href"
  | "home.mosaic.__visible"
  | "home.mosaic.items"
  | `home.mosaic.items.${number}`
  | `home.mosaic.items.${number}.image`
  | `home.mosaic.items.${number}.tag`
  | "home.specialties.__visible"
  | "home.specialties.kicker"
  | "home.specialties.title"
  | "home.specialties.title_accents"
  | "home.specialties.lead"
  | "home.activities.__visible"
  | "home.activities.kicker"
  | "home.activities.title"
  | "home.activities.title_accents"
  | "home.activities.lead"
  | "home.activities.featured"
  | "home.mentorship.__visible"
  | "home.mentorship.kicker"
  | "home.mentorship.title"
  | "home.mentorship.lead"
  | "home.mentorship.top_label"
  | "home.mentorship.bottom_label"
  | "home.highlights.__visible"
  | "home.highlights.kicker"
  | "home.highlights.title"
  | "home.highlights.title_accents"
  | "home.highlights.events_button_label"
  | "home.highlights.achievements_button_label"
  | "home.testimonials.__visible"
  | "home.testimonials.kicker"
  | "home.testimonials.title"
  | "home.testimonials.title_accents"
  | "home.testimonials.lead"
  | "home.partners.__visible"
  | "home.partners.kicker"
  | "home.partners.title"
  | "home.partners.title_accents"
  | "home.partners.lead"
  | "home.board.__visible"
  | "home.board.kicker"
  | "home.board.title"
  | "home.board.title_accents"
  | "home.board.lead"
  | "home.cta.title"
  | "home.cta.text"
  | "home.cta.button_label"
  | "home.cta.button_href"
  | "home.cta.image"
  | "activities.__order"
  | `activities#${number}`
  | `activities#${number}.__visible`
  | `activities#${number}.title`
  | `activities#${number}.short_title`
  | `activities#${number}.icon`
  | `activities#${number}.description`
  | `activities#${number}.points`
  | `activities#${number}.points.${number}`
  | `activities#${number}.image`
  | "marquee_items.__order"
  | `marquee_items#${number}`
  | `marquee_items#${number}.__visible`
  | `marquee_items#${number}.text`
  | "mentorship_steps.__order"
  | `mentorship_steps#${number}`
  | `mentorship_steps#${number}.__visible`
  | `mentorship_steps#${number}.title`
  | `mentorship_steps#${number}.text`
  | "partners.__order"
  | `partners#${number}`
  | `partners#${number}.__visible`
  | `partners#${number}.name`
  | `partners#${number}.logo`
  | `partners#${number}.url`
  | `partners#${number}.description`
  | "specialties.__order"
  | `specialties#${number}`
  | `specialties#${number}.__visible`
  | `specialties#${number}.title`
  | `specialties#${number}.icon`
  | `specialties#${number}.keywords`
  | `specialties#${number}.keywords.${number}`
  | `specialties#${number}.description`
  | `specialties#${number}.long_description`
  | `specialties#${number}.focus`
  | `specialties#${number}.focus.${number}`
  | `specialties#${number}.image`
  | "testimonials.__order"
  | `testimonials#${number}`
  | `testimonials#${number}.__visible`
  | `testimonials#${number}.author_name`
  | `testimonials#${number}.author_role`
  | `testimonials#${number}.quote`
  | `testimonials#${number}.photo`
  | `testimonials#${number}.member`
  | `@event#${number}`
  | `@achievement#${number}`
  | `@gallery#${number}`
  | `@free_page#${number}`;

export type FieldType =
  | "accents"
  | "icon"
  | "image"
  | "link"
  | "list"
  | "reference"
  | "text"
  | "textarea";

export type FieldMeta = {
  type: FieldType;
  /** For `accents`: the field whose words can be highlighted. */
  of?: string;
  /** For `image`: shown full screen, never a low resolution media. */
  backdrop?: boolean;
  max?: number;
};

/** Data cache tags of each page (§7.2), used by getPage(). */
export const PAGE_TAGS: Record<PageKey, readonly string[]> = {
  "home": [
    "page:home",
    "collection:marquee_items",
    "collection:specialties",
    "collection:activities",
    "collection:mentorship_steps",
    "collection:testimonials",
    "collection:partners",
    "events",
    "achievements",
    "board"
  ]
};

/** Sections of each page in their default order, with the React component that renders them. */
export const PAGE_SECTIONS: Record<
  PageKey,
  readonly { key: string; component: string; position: "first" | "last" | null; hideable: boolean }[]
> = {
  "home": [
    {
      "key": "hero",
      "component": "HomeHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "marquee",
      "component": "Marquee",
      "position": null,
      "hideable": true
    },
    {
      "key": "manifesto",
      "component": "Manifesto",
      "position": null,
      "hideable": true
    },
    {
      "key": "mosaic",
      "component": "PhotoMosaic",
      "position": null,
      "hideable": true
    },
    {
      "key": "specialties",
      "component": "BranchesScroller",
      "position": null,
      "hideable": true
    },
    {
      "key": "activities",
      "component": "ActivityStack",
      "position": null,
      "hideable": true
    },
    {
      "key": "mentorship",
      "component": "MentorshipFlow",
      "position": null,
      "hideable": true
    },
    {
      "key": "highlights",
      "component": "Highlights",
      "position": null,
      "hideable": true
    },
    {
      "key": "testimonials",
      "component": "Testimonials",
      "position": null,
      "hideable": true
    },
    {
      "key": "partners",
      "component": "Partners",
      "position": null,
      "hideable": true
    },
    {
      "key": "board",
      "component": "Board",
      "position": null,
      "hideable": true
    },
    {
      "key": "cta",
      "component": "CtaBanner",
      "position": "last",
      "hideable": false
    }
  ]
};

/** Field metadata by key pattern: list indexes become `#`, collection items `name#`. */
export const FIELD_META: Record<string, FieldMeta> = {
  "activities#.description": {
    "type": "textarea",
    "max": 300
  },
  "activities#.icon": {
    "type": "icon"
  },
  "activities#.image": {
    "type": "image"
  },
  "activities#.points": {
    "type": "list",
    "max": 4
  },
  "activities#.points.#": {
    "type": "text",
    "max": 40
  },
  "activities#.short_title": {
    "type": "text",
    "max": 30
  },
  "activities#.title": {
    "type": "text",
    "max": 60
  },
  "home.activities.featured": {
    "type": "reference",
    "of": "activities",
    "max": 4
  },
  "home.activities.kicker": {
    "type": "text",
    "max": 60
  },
  "home.activities.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.activities.title": {
    "type": "text",
    "max": 90
  },
  "home.activities.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.board.kicker": {
    "type": "text",
    "max": 60
  },
  "home.board.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.board.title": {
    "type": "text",
    "max": 90
  },
  "home.board.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.cta.button_href": {
    "type": "link"
  },
  "home.cta.button_label": {
    "type": "text",
    "max": 40
  },
  "home.cta.image": {
    "type": "image",
    "backdrop": true
  },
  "home.cta.text": {
    "type": "textarea",
    "max": 300
  },
  "home.cta.title": {
    "type": "text",
    "max": 90
  },
  "home.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "home.hero.buttons.#.href": {
    "type": "link"
  },
  "home.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "home.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "home.hero.title": {
    "type": "text",
    "max": 90
  },
  "home.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.highlights.achievements_button_label": {
    "type": "text",
    "max": 40
  },
  "home.highlights.events_button_label": {
    "type": "text",
    "max": 40
  },
  "home.highlights.kicker": {
    "type": "text",
    "max": 60
  },
  "home.highlights.title": {
    "type": "text",
    "max": 90
  },
  "home.highlights.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.manifesto.button_href": {
    "type": "link"
  },
  "home.manifesto.button_label": {
    "type": "text",
    "max": 40
  },
  "home.manifesto.foot_text": {
    "type": "textarea",
    "max": 300
  },
  "home.manifesto.kicker": {
    "type": "text",
    "max": 60
  },
  "home.manifesto.text": {
    "type": "textarea",
    "max": 400
  },
  "home.manifesto.text_accents": {
    "type": "accents",
    "of": "text"
  },
  "home.mentorship.bottom_label": {
    "type": "text",
    "max": 30
  },
  "home.mentorship.kicker": {
    "type": "text",
    "max": 60
  },
  "home.mentorship.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.mentorship.title": {
    "type": "text",
    "max": 90
  },
  "home.mentorship.top_label": {
    "type": "text",
    "max": 30
  },
  "home.mosaic.items": {
    "type": "list",
    "max": 3
  },
  "home.mosaic.items.#.image": {
    "type": "image"
  },
  "home.mosaic.items.#.tag": {
    "type": "text",
    "max": 30
  },
  "home.partners.kicker": {
    "type": "text",
    "max": 60
  },
  "home.partners.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.partners.title": {
    "type": "text",
    "max": 90
  },
  "home.partners.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.specialties.kicker": {
    "type": "text",
    "max": 60
  },
  "home.specialties.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.specialties.title": {
    "type": "text",
    "max": 90
  },
  "home.specialties.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.testimonials.kicker": {
    "type": "text",
    "max": 60
  },
  "home.testimonials.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.testimonials.title": {
    "type": "text",
    "max": 90
  },
  "home.testimonials.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "marquee_items#.text": {
    "type": "text",
    "max": 40
  },
  "mentorship_steps#.text": {
    "type": "textarea",
    "max": 200
  },
  "mentorship_steps#.title": {
    "type": "text",
    "max": 40
  },
  "partners#.description": {
    "type": "textarea",
    "max": 240
  },
  "partners#.logo": {
    "type": "image"
  },
  "partners#.name": {
    "type": "text",
    "max": 80
  },
  "partners#.url": {
    "type": "link"
  },
  "specialties#.description": {
    "type": "textarea",
    "max": 240
  },
  "specialties#.focus": {
    "type": "list",
    "max": 5
  },
  "specialties#.focus.#": {
    "type": "text",
    "max": 90
  },
  "specialties#.icon": {
    "type": "icon"
  },
  "specialties#.image": {
    "type": "image"
  },
  "specialties#.keywords": {
    "type": "list",
    "max": 3
  },
  "specialties#.keywords.#": {
    "type": "text",
    "max": 24
  },
  "specialties#.long_description": {
    "type": "textarea",
    "max": 600
  },
  "specialties#.title": {
    "type": "text",
    "max": 60
  },
  "testimonials#.author_name": {
    "type": "text",
    "max": 80
  },
  "testimonials#.author_role": {
    "type": "text",
    "max": 80
  },
  "testimonials#.member": {
    "type": "reference",
    "of": "members",
    "max": 1
  },
  "testimonials#.photo": {
    "type": "image"
  },
  "testimonials#.quote": {
    "type": "textarea",
    "max": 500
  }
};

export const RESERVED_SLUGS = [
  "a-propos",
  "communaute",
  "activites",
  "evenements",
  "actions",
  "rejoindre",
  "galeries",
  "cotisation",
  "paiement",
  "api",
  "branches",
  "admin",
  "sitemap.xml",
  "robots.txt"
] as const;

export const INTERNAL_PATHS = [
  "/",
  "/a-propos",
  "/communaute",
  "/activites",
  "/evenements",
  "/actions",
  "/rejoindre",
  "/galeries",
  "/cotisation",
  "/cotisation/verifier"
] as const;

/** Metadata of an edit key: `home.hero.buttons.1.label` → `home.hero.buttons.#.label`. */
export function fieldMetaOf(key: EditKey): FieldMeta | undefined {
  const pattern = key.replace(/#\d+/, "#").replace(/\.\d+(?=\.|$)/g, ".#");
  return FIELD_META[pattern];
}
