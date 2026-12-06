/**
 * What the edit-mode coverage test expects on each page (ARCHITECTURE §13, step 7).
 *
 * Section fields come from the registry; the collections shown by a section, and the fields
 * shown for each item, come from annexe A. Exemptions name the zones that the current data or
 * state does not show, with the reason: the test still fails on any other missing key.
 */
export type CoverageRoute = {
  path: string;
  /** Registry page of the zones (`event_detail` for an event…). */
  page: string;
  /** Sections of the page rendered by this route (default: every visible section). */
  sections?: string[];
  /** Keys rendered here although they belong to another page or section. */
  extra?: string[];
  /** Keys (or `page.section`, or `collection#.field`) not shown here, with the reason. */
  exempt?: Record<string, string>;
  /**
   * Keys (or `page.section`) shown only with some data: a function of the page data gives the
   * reason to exempt them, or `null` when they must be there.
   */
  when?: Record<string, (data: CoverageData) => string | null>;
};

/** What the coverage test reads from `GET /pages/{page}`. */
export type CoverageData = {
  collections: Record<string, Record<string, unknown>[]>;
  relations: Record<string, unknown>;
};

export type CollectionShown = {
  collection: string;
  /** Item fields shown on the page. */
  fields: string[];
  /** Whether each item element carries `data-edit-item` (default true). */
  item?: boolean;
  /** Ids actually shown (a reference field), from the section content. */
  ids?: (content: Record<string, unknown>) => number[];
  /** Item fields not rendered when empty (an optional role, photo or site). */
  optional?: string[];
};

const listOf = (data: CoverageData, name: string) => data.collections[name] ?? [];
const boardOf = (data: CoverageData) => (Array.isArray(data.relations.board) ? (data.relations.board as Record<string, unknown>[]) : []);

/** Sections Bureau, Partenaires and Témoignages: absent while their list is empty (§11.10). */
const EMPTY_HIDES = "liste publique vide : la section ne s'affiche pas (§11.10)";
const partnersShown = (prefix: string) => ({
  [prefix]: (data: CoverageData) => (listOf(data, "partners").length ? null : EMPTY_HIDES),
  [`${prefix}.link_label`]: (data: CoverageData) =>
    listOf(data, "partners").some((partner) => partner.url) ? null : "aucun partenaire n'a de site : aucun lien à nommer",
});
const boardShown = (prefix: string) => ({
  [prefix]: (data: CoverageData) => (boardOf(data).length ? null : EMPTY_HIDES),
  [`${prefix}.linkedin_label`]: (data: CoverageData) =>
    boardOf(data).some((member) => member.linkedin_url) ? null : "aucun membre n'a de profil LinkedIn",
});
const OBSOLETE_MAIL = "clé transitoire du formulaire de messagerie, obsolète depuis C93 (retrait par Backend après la fusion du site)";
const AFTER_LOOKUP = "cotisations du membre : affichées seulement après la recherche (code membre et téléphone)";
const AFTER_LOOKUP_ERROR = "affiché seulement après une recherche infructueuse";

export const coverageRoutes: CoverageRoute[] = [
  {
    path: "/",
    page: "home",
    when: {
      "home.testimonials": (data) => (listOf(data, "testimonials").length ? null : EMPTY_HIDES),
      ...partnersShown("home.partners"),
      ...boardShown("home.board"),
    },
  },
  { path: "/a-propos", page: "about", when: boardShown("about.board") },
  { path: "/communaute", page: "community", when: boardShown("community.board") },
  { path: "/activites", page: "activities", when: partnersShown("activities.partners") },
  {
    path: "/evenements",
    page: "events",
    exempt: {
      "events.upcoming.register_label": "aucun événement à venir : pas d'événement à la une",
      "events.upcoming.details_label": "aucun événement à venir : pas d'événement à la une",
      "events.past.empty_title": "il y a des événements passés",
      "events.past.empty_text": "il y a des événements passés",
    },
    extra: ["galleries.list.items_count_label", "galleries.list.event_link_label"],
  },
  {
    path: "/evenements/remise-des-echarpes-promotion-wecode",
    page: "event_detail",
    sections: ["labels"],
    extra: ["layout.ui.gallery_kicker"],
    exempt: {
      "event_detail.labels.kicker_upcoming": "événement passé : le surtitre « Événement passé » s'affiche",
      "event_detail.labels.register_label": "pas d'inscription externe",
      "event_detail.labels.meta_place": "événement sans lieu",
      "event_detail.labels.cancelled_notice": "événement non annulé",
      "event_detail.labels.galleries_title": "une seule galerie : elle s'affiche sous le surtitre « Galerie » de layout.ui.gallery_kicker",
      "event_detail.labels.format_in_person": "événement sans format : la ligne « Format » montre la catégorie",
      "event_detail.labels.format_online": "événement sans format",
      "event_detail.labels.format_hybrid": "événement sans format",
      "event_detail.labels.tickets_title": "événement passé sans tarif : le bloc des billets (F9) ne s'affiche pas",
      "event_detail.labels.tickets_note": "événement passé sans tarif : le bloc des billets (F9) ne s'affiche pas",
      "event_detail.labels.eligibility_alumni": "aucun tarif : l'éligibilité d'un tarif (F9) ne s'affiche pas",
      "event_detail.labels.eligibility_everyone": "aucun tarif : l'éligibilité d'un tarif (F9) ne s'affiche pas",
      "event_detail.labels.eligibility_members": "aucun tarif : l'éligibilité d'un tarif (F9) ne s'affiche pas",
      "event_detail.labels.sales_until": "aucun tarif : la fin des ventes d'un tarif (F9) ne s'affiche pas",
      "event_detail.labels.sales_from": "aucun tarif : le début des ventes d'un tarif (C57) ne s'affiche pas",
    },
  },
  {
    path: "/actions",
    page: "achievements",
    exempt: {
      "achievements.list.filter_all_label": "une seule catégorie : les filtres apparaissent à partir de deux",
      "achievements.list.filter_group_label": "une seule catégorie : les filtres apparaissent à partir de deux",
    },
  },
  {
    path: "/actions/naissance-de-we-connect",
    page: "achievement_detail",
    extra: ["layout.ui.gallery_kicker"],
    exempt: {
      "achievement_detail.labels.meta_period": "réalisation sans période",
      "achievement_detail.labels.others_kicker": "une seule réalisation : pas de bloc « D'autres actions »",
      "achievement_detail.labels.others_title": "une seule réalisation : pas de bloc « D'autres actions »",
    },
  },
  {
    path: "/rejoindre",
    page: "join",
    exempt: {
      "join.form.name_label": OBSOLETE_MAIL,
      "join.form.specialty_none_label": OBSOLETE_MAIL,
      "join.form.mail_subject": OBSOLETE_MAIL,
      "join.form.mail_body": OBSOLETE_MAIL,
      "join.form.error_text": "affiché seulement après un envoi incomplet",
      "join.form.success_title": "affiché seulement après l'envoi",
      "join.form.success_text": "affiché seulement après l'envoi",
      "join.form.success_again_label": "affiché seulement après l'envoi",
      "specialties#.title": "options de la liste « Branche » : une option ne se sélectionne pas au clic",
    },
  },
  {
    path: "/galeries",
    page: "galleries",
    sections: ["hero", "list"],
    exempt: {
      "galleries.list.empty_title": "il y a des galeries",
      "galleries.list.empty_text": "il y a des galeries",
      "galleries.list.items_count_one": "aucune galerie d'une seule photo",
    },
  },
  {
    path: "/galeries/remise-des-echarpes-promotion-wecode",
    page: "galleries",
    sections: ["detail"],
    extra: ["galleries.hero.kicker", "galleries.list.items_count_label", "galleries.list.event_link_label"],
  },
  { path: "/page-introuvable", page: "not_found" },
  {
    path: "/cotisation",
    page: "dues",
    exempt: {
      "dues.lookup.not_found_text": AFTER_LOOKUP_ERROR,
      "dues.lookup.member_code_error": "affiché seulement après une recherche sans code membre",
      "dues.lookup.phone_error": "affiché seulement après une recherche sans téléphone",
      "dues.lookup.searching_label": "affiché seulement pendant la recherche",
      "dues.lookup.change_label": AFTER_LOOKUP,
      "dues.dues.title": AFTER_LOOKUP,
      "dues.dues.empty_text": AFTER_LOOKUP,
      "dues.dues.amount_due_label": AFTER_LOOKUP,
      "dues.dues.amount_paid_label": AFTER_LOOKUP,
      "dues.dues.remaining_label": AFTER_LOOKUP,
      "dues.dues.amount_to_pay_label": AFTER_LOOKUP,
      "dues.dues.payment_label": AFTER_LOOKUP,
      "dues.dues.consent_label": AFTER_LOOKUP,
      "dues.dues.submit_label": AFTER_LOOKUP,
      "dues.dues.greeting": AFTER_LOOKUP,
      "dues.dues.due_date_text": AFTER_LOOKUP,
      "dues.dues.choose_label": AFTER_LOOKUP,
      "dues.dues.status_unpaid": AFTER_LOOKUP,
      "dues.dues.status_partial": AFTER_LOOKUP,
      "dues.dues.offline_text": AFTER_LOOKUP,
      "dues.dues.amount_note": AFTER_LOOKUP,
      "dues.dues.method_error": AFTER_LOOKUP,
      "dues.dues.consent_error": AFTER_LOOKUP,
      "dues.dues.submitting_label": AFTER_LOOKUP,
      "dues.dues.redirecting_label": AFTER_LOOKUP,
    },
    when: {
      "faqs#.question": (data) => (listOf(data, "faqs").length ? null : "aucune question « cotisation » publiée"),
      "faqs#.answer": (data) => (listOf(data, "faqs").length ? null : "aucune question « cotisation » publiée"),
    },
  },
  {
    path: "/cotisation/verifier",
    page: "dues_verify",
    exempt: {
      "dues_verify.form.not_found_text": "affiché seulement après une référence introuvable",
      "dues_verify.form.reference_error": "affiché seulement après une vérification sans référence",
      "dues_verify.form.searching_label": "affiché seulement pendant la vérification",
      "dues_verify.result": "résultat affiché seulement après une vérification",
    },
  },
];

/** Collections shown by each section (annexe A), and the item fields shown. */
export const collectionFields: Record<string, CollectionShown[]> = {
  "home.marquee": [{ collection: "marquee_items", fields: ["text"], item: false }],
  "home.specialties": [{ collection: "specialties", fields: ["image", "icon", "title", "description", "keywords"] }],
  "home.activities": [
    {
      collection: "activities",
      fields: ["title", "description", "points", "image", "icon"],
      ids: (content) => ((content.featured as number[]) ?? []).slice(0, 4),
    },
  ],
  "home.mentorship": [{ collection: "mentorship_steps", fields: ["title", "text"] }],
  "home.testimonials": [{ collection: "testimonials", fields: ["quote", "author_name", "author_role", "photo"], optional: ["author_role", "photo"] }],
  "home.partners": [{ collection: "partners", fields: ["name", "logo", "url", "description"], optional: ["url", "description"] }],
  "activities.partners": [{ collection: "partners", fields: ["name", "logo", "url", "description"], optional: ["url", "description"] }],
  "about.story": [{ collection: "story_steps", fields: ["title", "text"] }],
  "about.mission": [{ collection: "mission_items", fields: ["icon", "title", "text"] }],
  "about.values": [{ collection: "values", fields: ["title", "text"] }],
  "community.constellation": [{ collection: "specialties", fields: ["icon", "title"] }],
  "community.marquee": [{ collection: "specialties", fields: ["title"], item: false }],
  "community.specialties": [
    { collection: "specialties", fields: ["image", "icon", "title", "long_description", "focus", "keywords"] },
  ],
  "activities.list": [
    { collection: "activities", fields: ["image", "short_title", "icon", "title", "description", "points"] },
  ],
  "join.form": [{ collection: "join_profiles", fields: ["icon", "title", "text"] }],
  "join.faq": [{ collection: "faqs", fields: ["question", "answer"] }],
  "dues.dues": [{ collection: "faqs", fields: ["question", "answer"] }],
};

/** Common zones that no page shows with the seeded content, and why. */
export const layoutExemptions: Record<string, string> = {
  "layout.ui.badge_upcoming": "aucun événement à venir",
  "layout.ui.event_card_upcoming_cta": "aucun événement à venir",
  "layout.ui.countdown_label": "compte à rebours : seulement pour un événement à venir daté",
  "layout.ui.countdown_days": "compte à rebours : seulement pour un événement à venir daté",
  "layout.ui.countdown_hours": "compte à rebours : seulement pour un événement à venir daté",
  "layout.ui.countdown_minutes": "compte à rebours : seulement pour un événement à venir daté",
  "layout.ui.countdown_seconds": "compte à rebours : seulement pour un événement à venir daté",
  "layout.ui.cancelled_badge": "aucun événement annulé (les annulés sont retirés des listes, Q18)",
  "layout.ui.places_left": "places restantes : inscription interne de F9",
  "layout.ui.places_left_one": "places restantes : inscription interne de F9",
  "layout.ui.privacy_link_label": "case de consentement des formulaires de F6 et F9",
  "layout.ui.ticketing_terms_link_label": "case de consentement de l'inscription (F9)",
  "layout.ui.price_free": "prix d'un tarif (F9) : aucun événement n'a de tarif",
  "layout.ui.price_from": "prix d'un tarif (F9) : aucun événement n'a de tarif",
  "layout.ui.lightbox_close": "boutons de la visionneuse : seulement quand une photo est ouverte",
  "layout.ui.lightbox_previous": "boutons de la visionneuse : seulement quand une photo est ouverte",
  "layout.ui.lightbox_next": "boutons de la visionneuse : seulement quand une photo est ouverte",
  "layout.payments.fee_hint": "frais de transaction (C97) : après le prix d'un tarif payant, aucun événement n'a de tarif",
  "layout.payments.fee_label": "frais de transaction (C97) : récapitulatif après le choix d'un tarif payant ou d'une échéance, et retour de paiement",
  "layout.payments.total_label": "frais de transaction (C97) : récapitulatif après le choix d'un tarif payant ou d'une échéance",
};
