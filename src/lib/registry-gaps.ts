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

  // Dues (§13 step 11, 10th design wave): /cotisation.
  "dues.lookup.member_code_error": "Saisis ton code membre : il commence par WCM-.",
  "dues.lookup.phone_error": "Saisis le numéro de téléphone enregistré sur ta fiche.",
  "dues.lookup.searching_label": "Recherche en cours…",
  "dues.lookup.change_label": "Changer de code membre",
  /** `{first_name}`: first name of the member found. */
  "dues.dues.greeting": "Bonjour {first_name} !",
  /** `{date}`: due date of the campaign. */
  "dues.dues.due_date_text": "À régler avant le {date}",
  "dues.dues.choose_label": "Cotisation à régler",
  "dues.dues.status_unpaid": "À payer",
  "dues.dues.status_partial": "Payée en partie",
  "dues.dues.offline_text": "Cette cotisation ne se règle pas en ligne : règle-la auprès du bureau, en main propre.",
  "dues.dues.amount_note": "Le montant est fixé par l’association : tu règles exactement ce qu’il te reste à payer.",
  "dues.dues.method_error": "Choisis ton moyen de paiement.",
  "dues.dues.consent_error": "Coche cette case pour payer.",
  "dues.dues.submitting_label": "Envoi en cours…",
  "dues.dues.redirecting_label": "Ouverture du paiement…",

  // Payment return (C83, 11th design wave): success of a membership due, without ticket. Same
  // text as the registry default added by Backend in F11b.
  "payment_return.states.success_dues_text":
    "Ta cotisation est bien réglée, merci de faire vivre le réseau ! Ton reçu part par e-mail : tu peux aussi le télécharger ici.",

  // « Vérifier un paiement » (§13 step 11): /cotisation/verifier.
  "dues_verify.form.reference_error": "Saisis la référence du paiement : elle commence par WCP-.",
  "dues_verify.form.searching_label": "Vérification…",
  "dues_verify.result.reference_label": "Référence",
  "dues_verify.result.single_title": "Ton paiement",
  "dues_verify.result.channel_cash": "Espèces",
  "dues_verify.result.channel_bank_transfer": "Virement",
  "dues_verify.result.channel_other": "Autre moyen",
  "dues_verify.result.not_paid_date": "Pas encore payé",
} as const;

export type RegistryGapKey = keyof typeof registryGaps;
