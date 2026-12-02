/**
 * Interface texts that the edit registry does not carry yet (ARCHITECTURE §21, rules 4 and 13).
 *
 * Design wrote them in the brand tone (tutoiement) and handed them to Backend for the registry
 * `defaults` (report of the 8th design wave, « Trous du registre »). Each key is the proposed
 * registry key: once the registry has it, the component reads the API value through `<Editable>`
 * and the entry is deleted from here. Nothing else stays hard-coded.
 */
export const registryGaps = {
  // Event detail: tariffs (aside) and prices in the lists.
  "event_detail.labels.tickets_title": "Les billets",
  "event_detail.labels.tickets_note": "Le choix du billet se fait à l’inscription.",
  "event_detail.labels.eligibility_everyone": "Ouvert à toutes et à tous",
  "event_detail.labels.eligibility_alumni": "Réservé aux alumni de Wecode",
  "event_detail.labels.eligibility_members": "Réservé aux membres de l’association",
  /** `{date}`: last day of sale. */
  "event_detail.labels.sales_until": "En vente jusqu’au {date}",
  "layout.ui.price_free": "Gratuit",
  /** `{price}`: the lowest price, « 2 000 F CFA ». */
  "layout.ui.price_from": "À partir de {price}",

  // Payment return page (§13 step 10).
  "payment_return.states.kicker": "Suivi du paiement",
  "payment_return.states.ussd_title": "Confirme le paiement sur ton téléphone.",
  /** `{method}`: « MTN MoMo » or « Moov Money ». */
  "payment_return.states.ussd_text":
    "{method} t’envoie une demande de confirmation. Valide-la avec ton code secret : cette page se met à jour dès que c’est fait.",
  "payment_return.states.ussd_steps": "Pas de demande reçue ? Compose le code de ton opérateur pour voir les paiements en attente.",
  "payment_return.states.slow_text":
    "La confirmation prend plus de temps que prévu. Ton paiement n’est pas perdu : vérifie à nouveau dans un instant.",
  "payment_return.states.check_label": "Vérifier maintenant",
  "payment_return.states.checking_label": "Vérification…",
  "payment_return.states.method_label": "Choisis un moyen de paiement",
  "payment_return.states.retrying_label": "Ouverture du paiement…",
  "payment_return.states.reference_label": "Référence",
  "payment_return.states.amount_label": "Montant",
  "payment_return.states.object_label": "Pour",
  "payment_return.states.not_found_title": "On ne retrouve pas ce paiement.",
  "payment_return.states.not_found_text":
    "Le lien est peut-être incomplet. Écris-nous en indiquant ta référence de paiement (WCP-…), on regarde avec toi.",
  "layout.errors.network_error": "La connexion a échoué. Vérifie ton réseau, puis réessaie.",
} as const;

export type RegistryGapKey = keyof typeof registryGaps;
