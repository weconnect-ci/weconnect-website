/**
 * Interface texts that the edit registry does not carry yet (ARCHITECTURE §21, rules 4 and 13).
 *
 * Each key is the registry key that Backend adds (lot F13, part A, C93): once `gen:contracts`
 * brings it, the component reads the API value through `<Editable>` and the entry is deleted from
 * here, then this file. Same texts as the registry defaults of the event registration form.
 */
export const registryGaps = {
  // « Rejoindre »: the alumni block shared with the event registration (C93).
  "join.form.alumni_label": "Je suis alumni Wecode",
  "join.form.specialty_placeholder": "Choisis ta spécialité",
  "join.form.cohort_placeholder": "Choisis ta cohorte",
} as const;

export type RegistryGapKey = keyof typeof registryGaps;
