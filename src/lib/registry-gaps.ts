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
} as const;

export type RegistryGapKey = keyof typeof registryGaps;
