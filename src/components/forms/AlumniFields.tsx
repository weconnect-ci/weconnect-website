"use client";

import { Editable } from "@/components/edit/Editable";
import { useEditable, useEditScope } from "@/components/edit/EditContext";
import { Icon } from "@/components/ui/Icon";
import type { EditKey } from "@/lib/edit/registry.gen";
import type { Cohort, Specialty } from "@/lib/types";

/** A text of the block and its registry key (`undefined` while the registry lacks it: shown, not editable). */
export type AlumniText = { value: string; k: EditKey | undefined };

export type AlumniErrors = { specialty_id?: string; cohort_id?: string };

/**
 * « Je suis alumni Wecode » block, shared by the event registration form and the « Rejoindre »
 * form (C93): a checkbox that opens Spécialité * and Cohorte *, the cohorts being those of the
 * chosen specialty. The API rule is the same on both endpoints: both fields are required when the
 * box is checked, and ignored otherwise.
 *
 * In edit mode the form is locked and the two lists are shown, so that their labels can be edited.
 */
export function AlumniFields({
  idPrefix,
  alumni,
  specialty,
  cohort,
  specialties,
  cohorts,
  errors,
  texts,
  onAlumni,
  onSpecialty,
  onCohort,
}: {
  /** Prefix of the element ids (`reg`, `join`). */
  idPrefix: string;
  alumni: boolean;
  /** Ids as strings, `""` when nothing is chosen. */
  specialty: string;
  cohort: string;
  specialties: Specialty[];
  cohorts: Cohort[];
  errors: AlumniErrors;
  texts: {
    alumni: AlumniText;
    specialty: AlumniText;
    specialtyPlaceholder: AlumniText;
    cohort: AlumniText;
    cohortPlaceholder: AlumniText;
  };
  onAlumni: (checked: boolean) => void;
  /** A new specialty empties the cohort: the caller resets it. */
  onSpecialty: (id: string) => void;
  onCohort: (id: string) => void;
}) {
  const locked = useEditScope();
  const [specialtyPlaceholder, specialtyPlaceholderAttrs] = useEditable(texts.specialtyPlaceholder.k, texts.specialtyPlaceholder.value);
  const [cohortPlaceholder, cohortPlaceholderAttrs] = useEditable(texts.cohortPlaceholder.k, texts.cohortPlaceholder.value);
  const specialtyCohorts = cohorts.filter((c) => String(c.specialty_id) === specialty);

  const invalid = (field: keyof AlumniErrors) =>
    errors[field] ? { "aria-invalid": true as const, "aria-describedby": `${idPrefix}-${field}-error` } : {};
  const fieldError = (field: keyof AlumniErrors) =>
    errors[field] ? (
      <p id={`${idPrefix}-${field}-error`} className="field-error">
        {errors[field]}
      </p>
    ) : null;

  return (
    <>
      <label className="check-field alumni-check">
        <input type="checkbox" name="is_alumni" value="1" checked={alumni} onChange={(e) => onAlumni(e.target.checked)} />
        <span className="check-box" aria-hidden="true">
          <Icon name="check" className="icon-sm" strokeWidth={3} />
        </span>
        <Editable k={texts.alumni.k} value={texts.alumni.value} />
      </label>

      {alumni || locked ? (
        <div className="form-grid register-alumni">
          <div className={`field${errors.specialty_id ? " is-invalid" : ""}`}>
            <select
              id={`${idPrefix}-specialty`}
              name="specialty_id"
              value={specialty}
              required
              data-field="specialty_id"
              onChange={(e) => onSpecialty(e.target.value)}
              {...invalid("specialty_id")}
            >
              <option value="" {...specialtyPlaceholderAttrs}>
                {specialtyPlaceholder}
              </option>
              {specialties.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
            <Editable
              as="label"
              htmlFor={`${idPrefix}-specialty`}
              className="is-fixed"
              k={texts.specialty.k}
              value={texts.specialty.value}
              after={<span aria-hidden="true"> *</span>}
            />
            {fieldError("specialty_id")}
          </div>
          <div className={`field${errors.cohort_id ? " is-invalid" : ""}`}>
            <select
              id={`${idPrefix}-cohort`}
              name="cohort_id"
              value={cohort}
              required
              disabled={!specialty}
              data-field="cohort_id"
              onChange={(e) => onCohort(e.target.value)}
              {...invalid("cohort_id")}
            >
              <option value="" {...cohortPlaceholderAttrs}>
                {cohortPlaceholder}
              </option>
              {specialtyCohorts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.year ? `${c.name} (${c.year})` : c.name}
                </option>
              ))}
            </select>
            <Editable
              as="label"
              htmlFor={`${idPrefix}-cohort`}
              className="is-fixed"
              k={texts.cohort.k}
              value={texts.cohort.value}
              after={<span aria-hidden="true"> *</span>}
            />
            {fieldError("cohort_id")}
          </div>
        </div>
      ) : null}
    </>
  );
}
