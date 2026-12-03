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
} as const;

export type RegistryGapKey = keyof typeof registryGaps;
