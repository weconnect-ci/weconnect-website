/**
 * Interface texts that the edit registry does not carry yet (ARCHITECTURE §21, rules 4 and 13).
 *
 * Design wrote them in the brand tone (tutoiement) and handed them to Backend for the registry
 * `defaults` (report of the 9th design wave, « Trous du registre »). Each key is the proposed
 * registry key: once the registry has it, the component reads the API value and the entry is
 * deleted from here. Nothing else stays hard-coded.
 *
 * The 23 texts of the 8th wave (tariffs, prices, payment return, network error) are in the
 * registry since F9 and are read from the API.
 */
export const registryGaps = {
  // Event detail: a tariff whose sale has not started yet (C57).
  /** `{date}`: first day of sale. */
  "event_detail.labels.sales_from": "Ventes à partir du {date}",

  // Registration form (§13 step 9).
  "event_detail.registration.loading_text": "Chargement des billets…",
  "event_detail.registration.unavailable_text":
    "On n’arrive pas à charger les billets. Vérifie ta connexion, puis réessaie.",
  "event_detail.registration.reload_label": "Réessayer",
  /** `{date}`: opening of the registrations. */
  "event_detail.registration.not_open_text": "Les inscriptions ouvrent le {date}. Reviens à ce moment-là !",
  "event_detail.registration.no_ticket_text": "Aucun billet n’est en vente pour le moment. Repasse bientôt !",
  "event_detail.registration.ticket_sold_out": "Épuisé",
  "event_detail.registration.specialty_placeholder": "Choisis ta spécialité",
  "event_detail.registration.cohort_placeholder": "Choisis ta cohorte",
  "event_detail.registration.photo_choose": "Choisir une photo",
  "event_detail.registration.photo_change": "Changer de photo",
  "event_detail.registration.photo_too_big": "Ta photo dépasse 5 Mo : choisis une image plus légère.",
  "event_detail.registration.photo_wrong_type": "Choisis une photo au format JPEG, PNG ou WebP.",
  "event_detail.registration.required_error": "Ce champ est à remplir.",
  "event_detail.registration.email_error": "Cette adresse e-mail ne semble pas valide.",
  "event_detail.registration.choice_error": "Fais un choix pour continuer.",
  "event_detail.registration.consent_error": "Coche cette case pour t’inscrire.",
  "event_detail.registration.total_label": "À payer",
  "event_detail.registration.submitting_label": "Envoi en cours…",
  "event_detail.registration.redirecting_label": "Ouverture du paiement…",
  "event_detail.registration.ticket_button": "Télécharger mon billet",
} as const;

export type RegistryGapKey = keyof typeof registryGaps;
