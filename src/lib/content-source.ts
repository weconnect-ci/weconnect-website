/**
 * TEMPORARY CONTENT SOURCE (wave 1) — the only module that reads the static content
 * (`@/lib/site`, `@/content/*`, `@/lib/images`).
 *
 * It exposes the reads of ARCHITECTURE §6.3 with their final signatures and returns data in the
 * shape of the API: field names of annexe A, `Media` objects with a focal point, sections as an
 * ordered list of `{ id, key, content }`. Pages and layouts only call these functions and pass
 * the results to the components as props.
 *
 * F4 replaces this file with `src/lib/api/queries.ts` (same function names, real API calls)
 * and deletes the static sources. Nothing else has to change for the content itself.
 */
import { actionCategories, actions, getAction, sortedActions, type ActionItem } from "@/content/actions";
import {
  events,
  getEvent as getStaticEvent,
  isUpcoming,
  pastEvents,
  upcomingEvents,
  type EventItem,
} from "@/content/events";
import { images, type ImageKey } from "@/lib/images";
import {
  activities as staticActivities,
  branches,
  faq,
  keyMessages,
  mentorshipCycle,
  missionItems,
  navLinks,
  profiles,
  siteConfig as staticSite,
  story,
  values as staticValues,
} from "@/lib/site";
import type {
  AchievementDetail,
  AchievementList,
  AchievementSummary,
  Activity,
  Category,
  CtaContent,
  EventDetail,
  EventSummary,
  GalleryItem,
  Media,
  PageCollections,
  PageData,
  PageKey,
  PageRelations,
  PageSection,
  PageSections,
  PageSeo,
  SectionKey,
  SiteData,
  Specialty,
} from "@/lib/types";

/* ——— Media ——— */

const imageKeys = Object.keys(images) as ImageKey[];

const variantsOf = (url: string, width: number) => {
  const variant = { url, width };
  return { thumb: variant, medium: variant, large: variant };
};

function media(key: ImageKey): Media {
  const image = images[key];
  const [x, y] = (image.position ?? "50% 50%").split(" ").map((v) => Number.parseFloat(v));
  return {
    id: imageKeys.indexOf(key) + 1,
    alt: image.alt,
    caption: null,
    credit: null,
    width: image.src.width,
    height: image.src.height,
    focal: { x, y },
    placeholder: image.src.blurDataURL ?? null,
    is_low_res: image.src.width < 1080,
    variants: variantsOf(image.src.src, image.src.width),
    share: null,
  };
}

const ogCover: Media = {
  id: imageKeys.length + 1,
  alt: "We.Connect — Connecter pour réussir",
  caption: null,
  credit: null,
  width: 1200,
  height: 630,
  focal: { x: 50, y: 50 },
  placeholder: null,
  is_low_res: false,
  variants: variantsOf(staticSite.ogImage, 1200),
  share: null,
};

/* ——— Helpers ——— */

const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const category = (name: string): Category => ({ name, slug: slugify(name) });

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Paragraphs of the static content as the sanitised HTML the API serves. */
const paragraphsToHtml = (paragraphs: string[]) => paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");

const noSeo: PageSeo = { meta_title: null, meta_description: null, og_image: null };

const seo = (meta_title: string, meta_description: string): PageSeo => ({
  meta_title,
  meta_description,
  og_image: null,
});

const pageIds: Record<PageKey, number> = {
  home: 100,
  about: 200,
  community: 300,
  activities: 400,
  events: 500,
  event_detail: 600,
  achievements: 700,
  achievement_detail: 800,
  join: 900,
  not_found: 1000,
};

/** Ordered `sections[]`, built from an object whose key order is the page order. */
function sectionsOf<K extends PageKey>(page: K, contents: PageSections[K]): PageSection<K>[] {
  return (Object.keys(contents) as SectionKey<K>[]).map(
    (key, index) =>
      ({ id: pageIds[page] + index + 1, key, content: contents[key] }) as PageSection<K>,
  );
}

const defaultCta = (image: ImageKey, overrides: Partial<Omit<CtaContent, "image">> = {}): CtaContent => ({
  title: "Prêt·e à connecter ?",
  text: "Alumni Wecode, nouveau sortant, mentor ou partenaire : la communauté grandit avec chaque lien créé.",
  button_label: "Rejoindre",
  button_href: "/rejoindre",
  ...overrides,
  image: media(image),
});

/* ——— Collections ——— */

const specialties: Specialty[] = branches.map((b, i) => ({
  id: i + 1,
  slug: b.slug,
  title: b.title,
  icon: b.icon,
  keywords: [...b.essence],
  description: b.description,
  long_description: b.long,
  focus: [...b.focus],
  image: media(b.image),
}));

const activities: Activity[] = staticActivities.map((a, i) => ({
  id: i + 1,
  slug: a.slug,
  title: a.title,
  short_title: a.short,
  icon: a.icon,
  description: a.description,
  points: [...a.points],
  image: media(a.image),
}));

const activityId = (slug: string) => activities.find((a) => a.slug === slug)?.id ?? 0;

/* ——— Events ——— */

const timePattern = /(\d{1,2})h(\d{2})(?:\s*[–-]\s*(\d{1,2})h(\d{2}))?/;

/** `date` (AAAA-MM-JJ) and free `time` (« 18h00 – 21h00 ») of the static events, as UTC datetimes. */
function eventTimes(e: EventItem) {
  if (!e.date) return { starts_at: null, ends_at: null };
  const match = e.time ? timePattern.exec(e.time) : null;
  const at = (h?: string, m?: string) => `${e.date}T${(h ?? "0").padStart(2, "0")}:${m ?? "00"}:00Z`;
  return {
    starts_at: at(match?.[1], match?.[2]),
    ends_at: match?.[3] ? at(match[3], match[4]) : null,
  };
}

function eventSummary(e: EventItem): EventSummary {
  return {
    slug: e.slug,
    title: e.title,
    category: category(e.category),
    excerpt: e.excerpt,
    ...eventTimes(e),
    date_tbc: false,
    temporal: isUpcoming(e) ? "upcoming" : "past",
    format: null,
    venue_name: e.location ?? null,
    city: null,
    cover: media(e.cover),
    is_featured: false,
    status: "scheduled",
    registration: {
      mode: e.registrationUrl ? "external" : "none",
      external_url: e.registrationUrl ?? null,
      opens_at: null,
      closes_at: null,
    },
    price_from: null,
  };
}

const galleryItems = (keys: ImageKey[] = []): GalleryItem[] =>
  keys.map((key) => ({ media: media(key), caption: null }));

function eventDetail(e: EventItem): EventDetail {
  const items = galleryItems(e.gallery);
  return {
    ...eventSummary(e),
    body_html: paragraphsToHtml(e.body),
    venue_address: null,
    map_url: null,
    ticket_types: [],
    galleries: items.length
      ? [
          {
            slug: e.slug,
            title: e.title,
            description: null,
            cover: items[0].media,
            taken_on: e.date ?? null,
            items_count: items.length,
            event: { slug: e.slug, title: e.title },
            items,
          },
        ]
      : [],
    seo: noSeo,
  };
}

/* ——— Achievements ——— */

function achievementSummary(a: ActionItem): AchievementSummary {
  return {
    slug: a.slug,
    title: a.title,
    category: category(a.category),
    period_label: a.period ?? null,
    sort_date: a.sortKey ? `${a.sortKey}-01` : null,
    excerpt: a.excerpt,
    cover: media(a.cover),
  };
}

function achievementDetail(a: ActionItem): AchievementDetail {
  const items = galleryItems(a.gallery);
  return {
    ...achievementSummary(a),
    body_html: paragraphsToHtml(a.body),
    highlights: a.highlights ?? [],
    gallery: items.length ? { items } : null,
    link: a.link ? { url: a.link.href, label: a.link.label } : null,
    seo: noSeo,
  };
}

/* ——— Reads (ARCHITECTURE §6.3) ——— */

const navLabel = (href: string) => navLinks.find((l) => l.href === href)?.label ?? "";

/** `GET /site` */
export async function getSite(): Promise<SiteData> {
  return {
    identity: {
      site_name: staticSite.name,
      tagline: staticSite.tagline,
      description: staticSite.description,
      logo: null,
      logo_on_dark: null,
      favicon: null,
      default_og_image: ogCover,
    },
    contact: {
      email: staticSite.email,
      phone_e164: staticSite.phone,
      phone_display: staticSite.phoneDisplay,
      city: staticSite.location,
      address: null,
      whatsapp: null,
    },
    social: { facebook: null, linkedin: null, instagram: null, tiktok: null, youtube: null, x: null },
    seo: {
      default_title: "We.Connect — Communauté alumni Wecode | Abidjan",
      title_template: "%s | We.Connect",
      keywords: [
        "We.Connect",
        "WeConnect",
        "Wecode",
        "Wecode alumni",
        "Abidjan",
        "Côte d'Ivoire",
        "communauté tech Abidjan",
        "réseau tech Côte d'Ivoire",
        "sécurité numérique",
        "fullstack",
        "data IA",
        "lead tech",
        "mentorat tech",
        "masterclass tech Abidjan",
      ],
      og_title: "We.Connect — Connecter pour réussir",
      og_description:
        "Communauté alumni Wecode à Abidjan : garder le lien entre les branches, partager, mentorat, événements et masterclasses.",
      twitter_description: "Communauté alumni Wecode à Abidjan. Événements, mentorat, masterclasses, partenariats.",
      google_site_verification: null,
      analytics_id: null,
    },
    legal: { privacy_page_slug: null, privacy_version: null, ticketing_terms_page_slug: null },
    layout: {
      header: {
        label_about: navLabel("/a-propos"),
        label_community: navLabel("/communaute"),
        label_activities: navLabel("/activites"),
        label_events: navLabel("/evenements"),
        label_achievements: navLabel("/actions"),
        label_join: navLabel("/rejoindre"),
        home_label: "Accueil",
        cta_label: "Rejoindre",
        menu_open_label: "Ouvrir le menu",
        menu_close_label: "Fermer le menu",
        brand_label: "We.Connect — accueil",
        nav_label: "Navigation principale",
        mobile_nav_label: "Navigation mobile",
      },
      footer: {
        intro: "Communauté alumni Wecode — connecter les talents pour réussir ensemble, à Abidjan et au-delà.",
        explore_title: "Explorer",
        contact_title: "Contact",
        members_title: "Membres",
        dues_link_label: "Payer ma cotisation",
        verify_link_label: "Vérifier un paiement",
        copyright: "© {year} We.Connect. Tous droits réservés.",
        show_tagline: true,
      },
      ui: {
        skip_link: "Aller au contenu",
        scroll_cue: "Défiler",
        hscroll_hint: "Faites défiler",
        date_tbc: "Date à préciser",
        badge_upcoming: "À venir",
        event_card_upcoming_cta: "Voir le programme",
        event_card_past_cta: "Revivre l’événement",
        achievement_card_cta: "Découvrir l’action",
        specialty_link: "Explorer la branche",
        activity_link: "En savoir plus",
        gallery_kicker: "Galerie",
        countdown_label: "Temps restant avant l’événement",
        countdown_days: "jours",
        countdown_hours: "heures",
        countdown_minutes: "min",
        countdown_seconds: "sec",
        cancelled_badge: "Annulé",
        places_left: "Plus que {n} places",
        lightbox_close: "Fermer",
        lightbox_previous: "Photo précédente",
        lightbox_next: "Photo suivante",
      },
    },
    footer_pages: [],
  };
}

const pages: { [K in PageKey]: () => Omit<PageData<K>, "key"> } = {
  home: () => {
    const sections: PageSections["home"] = {
      hero: {
        title: "Le lien vivant entre les talents Wecode.",
        title_accents: ["vivant"],
        image: media("remiseEcharpes"),
        buttons: [
          { label: "Rejoindre la communauté", href: "/rejoindre" },
          { label: "Notre histoire", href: "/a-propos" },
        ],
      },
      marquee: {},
      manifesto: {
        kicker: "Notre raison d’être",
        text: "Après Wecode, on ne se quitte pas. We.Connect rassemble les talents de toutes les branches pour garder le lien, transmettre aux plus jeunes et ouvrir des portes — ensemble, à Abidjan et au-delà.",
        text_accents: ["We.Connect", "lien", "transmettre", "ensemble"],
        foot_text:
          "Né d’une poignée de bénéficiaires des formations Wecode, We.Connect est le réseau vivant qui prolonge l’aventure : on se retrouve, on partage, on accompagne.",
        button: { label: "Découvrir notre histoire", href: "/a-propos" },
      },
      mosaic: {
        items: [
          { image: media("coursFormateur"), tag: "Transmettre" },
          { image: media("selfieFullstack"), tag: "Se retrouver" },
          { image: media("priseDeNotes"), tag: "Grandir ensemble" },
        ],
        label: "La communauté en images",
      },
      specialties: {
        kicker: "Quatre branches, une communauté",
        title: "Tous les talents Wecode, un même réseau.",
        title_accents: ["réseau"],
        lead: "Sécurité, code, données, leadership : We.Connect croise les expertises pour accélérer les opportunités collectives.",
      },
      activities: {
        kicker: "Ce que nous faisons",
        title: "Rencontres, transmission, ouverture.",
        title_accents: ["transmission"],
        lead: "Une communauté active qui crée de la valeur réelle pour ses membres et pour la prochaine génération tech.",
        featured: ["evenements", "mentorat", "masterclasses", "partenariats"].map(activityId),
      },
      mentorship: {
        kicker: "Mentorat fraternel",
        title: "Grands frères, grandes sœurs.",
        lead: "Accompagner celles et ceux qui sortent tout juste des modules : c’est le cœur de We.Connect. Une relation de pair à pair, pas une hiérarchie.",
        top_label: "ALUMNI",
        bottom_label: "NOUVEAUX SORTANTS",
      },
      highlights: {
        kicker: "À la une",
        title: "La vie de la communauté.",
        title_accents: ["vie"],
        events_button_label: "Événements",
        achievements_button_label: "Actions",
      },
      cta: defaultCta("selfieAlumni"),
    };
    const collections: PageCollections["home"] = {
      marquee_items: keyMessages.map((text, i) => ({ id: i + 1, text })),
      specialties,
      activities,
      mentorship_steps: mentorshipCycle.map((s, i) => ({ id: i + 1, title: s.title, text: s.text })),
    };
    const event = upcomingEvents()[0] ?? pastEvents()[0];
    const achievement = sortedActions()[0];
    const relations: PageRelations["home"] = {
      highlight_event: event ? eventSummary(event) : null,
      highlight_achievement: achievement ? achievementSummary(achievement) : null,
    };
    return { seo: noSeo, sections: sectionsOf("home", sections), collections, relations };
  },

  about: () => ({
    seo: seo(
      "À propos — Notre histoire, vision et mission",
      "Née après les formations Wecode, We.Connect fédère les alumni de toutes les branches à Abidjan pour garder le lien, transmettre et ouvrir des portes.",
    ),
    sections: sectionsOf("about", {
      hero: {
        kicker: "Notre histoire",
        title: "Né après Wecode. Construit pour durer.",
        title_accents: ["durer"],
        lead: "We.Connect, c’est l’histoire d’une poignée de bénéficiaires qui ont refusé de perdre le lien à la fin des parcours — et qui ont décidé d’en faire un réseau.",
        image: media("graduationDataIa"),
        buttons: [],
      },
      story: {
        kicker: "D’où l’on vient",
        title: "De la formation à la communauté.",
        title_accents: ["communauté"],
      },
      origin: {
        image: media("remiseEcharpes"),
        title: "Là où tout commence.",
        text: "Une promotion Wecode lors de la remise des écharpes — cyber sécurité, fullstack, data & IA. C’est de ces parcours qu’est né We.Connect.",
      },
      positioning: {
        kicker: "Bien nous situer",
        title: "Wecode forme. We.Connect relie.",
        title_accents: ["We.Connect"],
        lead: "We.Connect n’est pas le programme de formation : c’est la communauté qui le prolonge. Fiers de nos origines, tournés vers la suite.",
        left_tag: "L’origine",
        left_title: "Wecode",
        left_text: "Le programme de formation, organisé par modules et par branches.",
        right_tag: "La communauté",
        right_title: "We.Connect",
        right_text: "Le réseau alumni vivant : rencontres, mentorat, partage et opportunités.",
      },
      vision: {
        kicker: "Notre vision",
        text: "Un réseau durable de talents tech formés via Wecode, où chaque membre reste connecté, progresse, et tire la génération suivante vers le haut — à Abidjan et au-delà.",
        text_accents: ["durable", "connecté", "haut"],
      },
      mission: {
        kicker: "Notre mission",
        title: "Fédérer tous les bénéficiaires Wecode.",
        lead: "Cinq engagements concrets qui guident chacune de nos actions.",
      },
      values: {
        kicker: "Ce qui nous guide",
        title: "Quatre principes, un même état d’esprit.",
        title_accents: ["principes"],
      },
      cta: defaultCta("salleAuditoire"),
    }),
    collections: {
      story_steps: story.map((s, i) => ({ id: i + 1, title: s.title, text: s.text })),
      mission_items: missionItems.map((m, i) => ({ id: i + 1, icon: m.icon, title: m.title, text: m.text })),
      values: staticValues.map((v, i) => ({ id: i + 1, title: v.title, text: v.text })),
    },
    relations: {},
  }),

  community: () => ({
    seo: seo(
      "Communauté — Sécurité numérique, fullstack, data & IA, lead tech",
      "Les alumni We.Connect viennent des quatre branches Wecode : sécurité numérique, développement fullstack, data & IA et lead tech. Un seul réseau à Abidjan.",
    ),
    sections: sectionsOf("community", {
      hero: {
        kicker: "Notre communauté",
        title: "Une communauté. Quatre expertises.",
        title_accents: ["communauté."],
        lead: "Sécurité numérique, développement fullstack, data & IA, lead tech : nos membres viennent de toutes les filières Wecode — et c’est précisément ce qui fait la force de la communauté.",
        image: media("promoFullstack"),
        buttons: [{ label: "Découvrir les expertises", href: "#securite-numerique" }],
      },
      constellation: {
        kicker: "Croiser les expertises",
        title: "Pas quatre silos : un réseau.",
        title_accents: ["réseau."],
        lead: "Un projet a besoin de sécurité, de code, de données et de leadership. En reliant les branches, We.Connect multiplie les rencontres utiles.",
        idle_title: "Quatre branches, égales.",
        idle_text:
          "Aucune hiérarchie entre les filières : chacune enrichit les autres. Touchez ou survolez une branche pour voir ses liens.",
      },
      marquee: {},
      specialties: {
        kicker_prefix: "Branche",
        focus_title: "Ce que la branche apporte au réseau",
      },
      cta: defaultCta("salleEntraide", {
        title: "Ta branche a sa place ici.",
        text: "Quelle que soit ta filière Wecode, rejoins un réseau où chaque expertise compte autant que les autres.",
      }),
    }),
    collections: { specialties },
    relations: {},
  }),

  activities: () => ({
    seo: seo(
      "Activités — Événements, mentorat, masterclasses, partenariats",
      "Rencontres, mentorat, masterclasses, formations, partenariats et partage d’expériences : ce que la communauté We.Connect fait ensemble à Abidjan.",
    ),
    sections: sectionsOf("activities", {
      hero: {
        kicker: "Ce que nous faisons",
        title: "Rencontres, transmission, ouverture.",
        title_accents: ["transmission,"],
        lead: "Six façons concrètes de faire vivre le réseau : on se retrouve, on se forme, on accompagne et on ouvre des portes — ensemble.",
        image: media("coursFormateur"),
        buttons: [],
      },
      list: {
        kicker: "Six activités",
        title: "Une communauté qui agit.",
        title_accents: ["agit."],
      },
      agenda: {
        kicker: "Agenda",
        title: "Tous nos rendez-vous, au même endroit.",
        lead: "Toutes nos rencontres, masterclasses et formations — à venir et passées — sont publiées sur la page Événements.",
        card_title: "Le calendrier de la communauté",
        card_text: "Prochains rendez-vous, souvenirs et galeries photos.",
        button: { label: "Voir les événements", href: "/evenements" },
      },
      cta: defaultCta("salleAuditoire", {
        title: "Envie de proposer une activité ?",
        text: "Une masterclass à animer, un partenariat à construire, une rencontre à organiser : la communauté est ouverte à tes idées.",
        button_label: "Proposer",
      }),
    }),
    collections: { activities },
    relations: {},
  }),

  events: () => ({
    seo: seo(
      "Événements — Rencontres, masterclasses et formations à Abidjan",
      "Tous les rendez-vous de la communauté We.Connect à Abidjan : événements à venir, rencontres passées, masterclasses, formations et cérémonies.",
    ),
    sections: sectionsOf("events", {
      hero: {
        kicker: "Événements",
        title: "Se retrouver, encore et toujours.",
        title_accents: ["encore"],
        lead: "Rencontres, masterclasses, formations, cérémonies : tous les rendez-vous de la communauté, à venir et passés.",
        image: media("selfieFullstack"),
        buttons: [{ label: "Voir les prochains rendez-vous", href: "#a-venir" }],
      },
      upcoming: {
        kicker: "À venir",
        title: "Les prochains rendez-vous.",
        title_accents: ["prochains"],
        register_label: "S’inscrire",
        details_label: "Détails",
        empty_title: "Le prochain rendez-vous arrive bientôt.",
        empty_text:
          "Aucun événement n’est annoncé pour le moment. Laisse-nous tes coordonnées pour être parmi les premiers informés.",
        empty_button: { label: "Être informé·e", href: "/rejoindre" },
      },
      past: {
        kicker: "Passés",
        title: "Ce que nous avons vécu ensemble.",
        title_accents: ["ensemble."],
        lead: "Retour en images sur les moments qui ont fait la communauté.",
        empty_title: "Les souvenirs arrivent.",
        empty_text: "Les événements passés seront publiés ici.",
        foot_text: "Tu as des photos d’un événement We.Connect ?",
        foot_link: { label: "Partage-les avec nous", href: "/rejoindre" },
      },
      cta: defaultCta("coursFormateur", {
        title: "Une idée d’événement ?",
        text: "Meetup, masterclass, atelier ou retrouvailles : propose ton idée, la communauté s’occupe du reste avec toi.",
        button_label: "Proposer",
      }),
    }),
    collections: {},
    relations: {},
  }),

  event_detail: () => ({
    seo: noSeo,
    sections: sectionsOf("event_detail", {
      labels: {
        kicker_upcoming: "À venir",
        kicker_past: "Événement passé",
        register_label: "S’inscrire",
        meta_date: "Date",
        meta_place: "Lieu",
        meta_format: "Format",
        back_label: "Tous les événements",
        others_kicker: "Encore plus",
        others_title: "D’autres rendez-vous.",
        cancelled_notice:
          "Cet événement est annulé. Si tu étais inscrit·e, un e-mail t’a été envoyé avec la suite à donner.",
        galleries_title: "L’événement en photos",
      },
    }),
    collections: {},
    relations: {},
  }),

  achievements: () => ({
    seo: seo(
      "Actions — Nos réalisations",
      "Mentorat, formations, partenariats, projets : toutes les réalisations de la communauté We.Connect, alumni Wecode à Abidjan.",
    ),
    sections: sectionsOf("achievements", {
      hero: {
        kicker: "Nos actions",
        title: "Ce que nous construisons ensemble.",
        title_accents: ["construisons"],
        lead: "Mentorat, formations, partenariats, projets : chaque action raconte un lien créé. Voici ce que la communauté a déjà réalisé.",
        image: media("devFullstack"),
        buttons: [],
      },
      list: {
        kicker: "Réalisations",
        title: "Des actions concrètes, pas des promesses.",
        title_accents: ["concrètes,"],
        filter_all_label: "Tout",
        filter_group_label: "Filtrer par catégorie",
        next_title: "La prochaine action s’écrit avec toi.",
        next_text: "Un projet, une formation, un partenariat à lancer ? Propose-le à la communauté.",
        next_link: { label: "Proposer une action", href: "/rejoindre" },
      },
      cta: defaultCta("promoFullstack", {
        title: "Construisons la suite.",
        text: "Tu portes un projet, une formation ou un partenariat qui peut servir la communauté ? Parlons-en.",
        button_label: "Proposer",
      }),
    }),
    collections: {},
    relations: {},
  }),

  achievement_detail: () => ({
    seo: noSeo,
    sections: sectionsOf("achievement_detail", {
      labels: {
        kicker_prefix: "Action",
        meta_category: "Catégorie",
        meta_period: "Période",
        meta_owner_label: "Porté par",
        meta_owner_value: "La communauté We.Connect",
        back_label: "Toutes les actions",
        others_kicker: "À découvrir",
        others_title: "D’autres actions.",
      },
    }),
    collections: {},
    relations: {},
  }),

  join: () => ({
    seo: seo(
      "Rejoindre — Alumni, mentors et partenaires",
      "Alumni Wecode, nouveau sortant, mentor ou partenaire : rejoins We.Connect, la communauté tech alumni d’Abidjan. Contact par téléphone ou e-mail.",
    ),
    sections: sectionsOf("join", {
      hero: {
        kicker: "Rejoindre We.Connect",
        title: "Prêt·e à connecter ?",
        title_accents: ["connecter"],
        lead: "Alumni Wecode, mentor, partenaire ou curieux·se de la scène tech abidjanaise : parlons. Chaque lien créé renforce le réseau.",
        image: media("duoDataIa"),
        buttons: [],
      },
      form: {
        kicker: "Ta demande",
        title: "Deux étapes, et on se connecte.",
        title_accents: ["connecte."],
        step1_label: "Tu es…",
        step2_label: "Présente-toi",
        name_label: "Nom complet",
        first_name_label: "Prénom",
        last_name_label: "Nom",
        email_label: "E-mail",
        phone_label: "Téléphone (facultatif)",
        specialty_label: "Branche Wecode",
        specialty_none_label: "Aucune / non concerné·e",
        cohort_label: "Cohorte",
        message_label: "Ton message (facultatif)",
        consent_label: "J’accepte que We.Connect utilise ces informations pour répondre à ma demande, selon sa {privacy}.",
        submit_label: "Envoyer ma demande",
        note: "L’envoi ouvre ton application de messagerie avec un message pré-rempli.",
        error_text: "Merci de renseigner ton nom et une adresse e-mail valide.",
        success_title: "Ta messagerie s’est ouverte.",
        success_text:
          "Il ne reste plus qu’à envoyer le message pré-rempli. Rien ne s’est ouvert ? Écris-nous directement à {email} ou appelle le {phone}.",
        success_again_label: "Modifier ma demande",
      },
      contact: {
        kicker: "Contact direct",
        title: "Tu préfères en parler de vive voix ?",
        call_label: "Appeler",
        write_label: "Écrire",
        find_label: "Nous trouver",
      },
      faq: {
        kicker: "Questions fréquentes",
        title: "Bon à savoir.",
        lead: "Les réponses aux questions qu’on nous pose le plus souvent.",
      },
    }),
    collections: {
      join_profiles: profiles.map((p, i) => ({ id: i + 1, key: p.id, icon: p.icon, title: p.title, text: p.text })),
      faqs: faq.map((f, i) => ({ id: i + 1, question: f.q, answer: f.a, placement: "rejoindre" as const })),
      specialties,
    },
    relations: {},
  }),

  not_found: () => ({
    seo: noSeo,
    sections: sectionsOf("not_found", {
      hero: {
        kicker: "Erreur 404",
        title: "Ce lien s’est perdu dans le réseau.",
        title_accents: ["perdu"],
        lead: "La page que tu cherches n’existe pas ou a été déplacée. Reconnectons-nous depuis l’accueil.",
        image: null,
        buttons: [
          { label: "Retour à l’accueil", href: "/" },
          { label: "Nous contacter", href: "/rejoindre" },
        ],
      },
    }),
    collections: {},
    relations: {},
  }),
};

/** `GET /pages/{page}` */
export async function getPage<K extends PageKey>(page: K): Promise<PageData<K>> {
  const build = pages[page] as () => Omit<PageData<K>, "key">;
  return { key: page, ...build() };
}

/** `GET /events?scope=` — upcoming soonest first, past most recent first, `all` in publication order. */
export async function getEvents({ scope }: { scope: "upcoming" | "past" | "all" }): Promise<EventSummary[]> {
  const list = scope === "upcoming" ? upcomingEvents() : scope === "past" ? pastEvents() : events;
  return list.map(eventSummary);
}

/** `GET /events/{slug}` */
export async function getEvent(slug: string): Promise<EventDetail | null> {
  const event = getStaticEvent(slug);
  return event ? eventDetail(event) : null;
}

/** `GET /achievements` — most recent first, with the categories actually used. */
export async function getAchievements(): Promise<AchievementList> {
  const data = sortedActions();
  return {
    data: data.map(achievementSummary),
    categories: actionCategories.filter((c) => data.some((a) => a.category === c)).map(category),
  };
}

/** `GET /achievements/{slug}` */
export async function getAchievement(slug: string): Promise<AchievementDetail | null> {
  const action = getAction(slug);
  return action ? achievementDetail(action) : null;
}

/** `GET /sitemap` */
export async function getSitemap(): Promise<{ path: string; updated_at: string | null }[]> {
  const fixed = ["/", "/a-propos", "/communaute", "/activites", "/evenements", "/actions", "/rejoindre"];
  return [
    ...fixed.map((path) => ({ path, updated_at: null })),
    ...events.map((e) => ({ path: `/evenements/${e.slug}`, updated_at: null })),
    ...actions.map((a) => ({ path: `/actions/${a.slug}`, updated_at: null })),
  ];
}
