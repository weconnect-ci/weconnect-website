import { FIELD_META, type EditKey } from "./registry.gen";

/**
 * Typed edit keys built from a section prefix (`about.hero`, `events.cta`…). A prefix must have
 * every field a component reads: a missing one is a compile error, as for any unknown key.
 */
export type PrefixWith<F extends string, K = EditKey> = K extends `${infer P}.${F}`
  ? P extends `${string}#${string}` | `${string}.${number}` | `${string}.${number}.${string}`
    ? never
    : P
  : never;

/** `PageHero` sections: kicker, title and accents, lead, image, buttons. */
export type HeroPrefix = PrefixWith<"kicker"> & PrefixWith<"lead"> & PrefixWith<"image"> & PrefixWith<"buttons">;

/** `CtaBanner` sections. */
export type CtaPrefix = PrefixWith<"button_label"> & PrefixWith<"button_href"> & PrefixWith<"image"> & PrefixWith<"text">;

/** Sections with a heading (kicker and title, optional accents and lead). */
export type HeadingPrefix = PrefixWith<"kicker"> & PrefixWith<"title">;

export type HeadingKeys = { kicker: EditKey; title: EditKey; accents?: EditKey; lead?: EditKey };

export type LinkKeys = { label?: EditKey; href?: EditKey };

/** Zones of a `PageHero`; all optional (a detail page hero shows the content of a record). */
export type HeroKeys = {
  kicker?: EditKey;
  title?: EditKey;
  accents?: EditKey;
  lead?: EditKey;
  image?: EditKey;
  buttons?: LinkKeys[];
};

/** Zones of a `CtaBanner`. */
export type CtaKeys = { title: EditKey; text: EditKey; label: EditKey; href: EditKey; image: EditKey };

/** Keys of a registry field, only if the registry has it. */
export function optionalKey(key: string): EditKey | undefined {
  return key in FIELD_META ? (key as EditKey) : undefined;
}

/** Heading keys of a section; accents and lead only when the section has them. */
export function headingKeys<P extends HeadingPrefix>(prefix: P): HeadingKeys {
  return {
    kicker: `${prefix}.kicker`,
    title: `${prefix}.title`,
    accents: optionalKey(`${prefix}.title_accents`),
    lead: optionalKey(`${prefix}.lead`),
  };
}

/** Zones of a page hero (`about.hero`…), with one pair of keys per button shown. */
export function heroKeys<P extends HeroPrefix>(prefix: P, buttons: number): HeroKeys {
  return {
    kicker: `${prefix}.kicker`,
    title: `${prefix}.title`,
    accents: `${prefix}.title_accents`,
    lead: `${prefix}.lead`,
    image: `${prefix}.image`,
    buttons: Array.from({ length: buttons }, (_, i) => ({
      label: `${prefix}.buttons.${i}.label` as const,
      href: `${prefix}.buttons.${i}.href` as const,
    })),
  };
}

export function ctaKeys<P extends CtaPrefix>(prefix: P): CtaKeys {
  return {
    title: `${prefix}.title` as `${P}.title` & EditKey,
    text: `${prefix}.text`,
    label: `${prefix}.button_label`,
    href: `${prefix}.button_href`,
    image: `${prefix}.image`,
  };
}
